from __future__ import annotations

import argparse
import json
import random
from pathlib import Path

import torch
from torch import nn
from torch.utils.data import DataLoader
from torchvision import datasets, transforms, utils


NOISE_DIM = 100
ROOT = Path(__file__).resolve().parents[1]


class Generator(nn.Module):
    def __init__(self, noise_dim: int = NOISE_DIM) -> None:
        super().__init__()
        self.network = nn.Sequential(
            nn.ConvTranspose2d(noise_dim, 128, kernel_size=7, stride=1, padding=0, bias=False),
            nn.BatchNorm2d(128),
            nn.ReLU(inplace=True),
            nn.ConvTranspose2d(128, 64, kernel_size=4, stride=2, padding=1, bias=False),
            nn.BatchNorm2d(64),
            nn.ReLU(inplace=True),
            nn.ConvTranspose2d(64, 1, kernel_size=4, stride=2, padding=1, bias=False),
            nn.Tanh(),
        )

    def forward(self, noise: torch.Tensor) -> torch.Tensor:
        return self.network(noise)


class Discriminator(nn.Module):
    def __init__(self) -> None:
        super().__init__()
        self.network = nn.Sequential(
            nn.Conv2d(1, 64, kernel_size=4, stride=2, padding=1, bias=False),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(64, 128, kernel_size=4, stride=2, padding=1, bias=False),
            nn.BatchNorm2d(128),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Flatten(),
            nn.Linear(128 * 7 * 7, 1),
            nn.Sigmoid(),
        )

    def forward(self, image: torch.Tensor) -> torch.Tensor:
        return self.network(image)


def initialize_weights(module: nn.Module) -> None:
    if isinstance(module, (nn.Conv2d, nn.ConvTranspose2d)):
        nn.init.normal_(module.weight, 0.0, 0.02)
    elif isinstance(module, nn.BatchNorm2d):
        nn.init.normal_(module.weight, 1.0, 0.02)
        nn.init.zeros_(module.bias)


def write_losses(path: Path, epochs: list[dict[str, float | int]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps({"source": "trained", "epochs": epochs}, indent=2) + "\n",
        encoding="utf-8",
    )


def write_sample_index(path: Path, epochs: list[int]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps({"epochs": epochs}, indent=2) + "\n", encoding="utf-8")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Train a compact DCGAN on MNIST.")
    parser.add_argument("--epochs", type=int, default=10)
    parser.add_argument("--batch-size", type=int, default=128)
    parser.add_argument("--sample-every", type=int, default=1)
    parser.add_argument("--workers", type=int, default=0)
    parser.add_argument("--seed", type=int, default=17)
    parser.add_argument("--device", choices=("cpu", "cuda"), default="cpu")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    if args.epochs < 1 or args.batch_size < 2 or args.sample_every < 1 or args.workers < 0:
        raise ValueError("Epochs, sample interval, and workers must be positive; batch size must be at least two.")
    if args.device == "cuda" and not torch.cuda.is_available():
        raise RuntimeError("CUDA was requested, but this PyTorch installation cannot access a CUDA device.")

    random.seed(args.seed)
    torch.manual_seed(args.seed)
    device = torch.device(args.device)
    ml_dir = Path(__file__).resolve().parent
    output_root = ROOT / "public"
    model_dir = output_root / "models"
    data_dir = ml_dir / "data"
    sample_dir = output_root / "samples"
    model_dir.mkdir(parents=True, exist_ok=True)
    sample_dir.mkdir(parents=True, exist_ok=True)

    transform = transforms.Compose(
        [
            transforms.ToTensor(),
            transforms.Normalize((0.5,), (0.5,)),
        ]
    )
    dataset = datasets.MNIST(root=data_dir, train=True, download=True, transform=transform)
    loader = DataLoader(
        dataset,
        batch_size=args.batch_size,
        shuffle=True,
        num_workers=args.workers,
        pin_memory=device.type == "cuda",
        drop_last=True,
    )

    generator = Generator().to(device)
    discriminator = Discriminator().to(device)
    generator.apply(initialize_weights)
    discriminator.apply(initialize_weights)

    criterion = nn.BCELoss()
    optimizer_g = torch.optim.Adam(generator.parameters(), lr=2e-4, betas=(0.5, 0.999))
    optimizer_d = torch.optim.Adam(discriminator.parameters(), lr=2e-4, betas=(0.5, 0.999))
    fixed_noise = torch.randn(64, NOISE_DIM, 1, 1, device=device)
    real_targets = torch.ones(args.batch_size, device=device)
    fake_targets = torch.zeros(args.batch_size, device=device)
    loss_history: list[dict[str, float | int]] = []
    sample_epochs: list[int] = []

    for epoch in range(1, args.epochs + 1):
        generator.train()
        discriminator.train()
        total_g = 0.0
        total_d = 0.0
        batches = 0

        for real_images, _ in loader:
            real_images = real_images.to(device, non_blocking=device.type == "cuda")
            batch_size = real_images.size(0)
            labels_real = real_targets[:batch_size]
            labels_fake = fake_targets[:batch_size]

            optimizer_d.zero_grad(set_to_none=True)
            real_probability = discriminator(real_images).view(-1)
            loss_d_real = criterion(real_probability, labels_real)
            loss_d_real.backward()

            noise = torch.randn(batch_size, NOISE_DIM, 1, 1, device=device)
            generated_images = generator(noise)
            fake_probability = discriminator(generated_images.detach()).view(-1)
            loss_d_fake = criterion(fake_probability, labels_fake)
            loss_d_fake.backward()
            loss_d = loss_d_real + loss_d_fake
            optimizer_d.step()

            optimizer_g.zero_grad(set_to_none=True)
            optimizer_d.zero_grad(set_to_none=True)
            generated_probability = discriminator(generated_images).view(-1)
            loss_g = criterion(generated_probability, labels_real)
            loss_g.backward()
            optimizer_g.step()

            total_g += loss_g.item()
            total_d += loss_d.item()
            batches += 1

        if batches == 0:
            raise RuntimeError("The MNIST data loader produced no training batches.")

        epoch_g = total_g / batches
        epoch_d = total_d / batches
        loss_history.append(
            {"epoch": epoch, "generator": epoch_g, "discriminator": epoch_d}
        )
        write_losses(output_root / "data" / "losses.json", loss_history)

        if epoch % args.sample_every == 0 or epoch == args.epochs:
            generator.eval()
            with torch.no_grad():
                samples = generator(fixed_noise).cpu()
            utils.save_image(
                samples,
                sample_dir / f"epoch_{epoch:03d}.png",
                nrow=8,
                normalize=True,
                value_range=(-1, 1),
                padding=2,
            )
            sample_epochs.append(epoch)
            write_sample_index(sample_dir / "index.json", sample_epochs)

        torch.save(generator.state_dict(), model_dir / "g.pth")
        print(
            f"epoch {epoch:03d}/{args.epochs:03d} "
            f"generator={epoch_g:.4f} discriminator={epoch_d:.4f}"
        )

    checkpoint = {
        "state_dict": generator.state_dict(),
        "noise_dim": NOISE_DIM,
        "epochs": args.epochs,
    }
    torch.save(checkpoint, model_dir / "g.pth")
    print(f"saved Generator checkpoint: {model_dir / 'g.pth'}")


if __name__ == "__main__":
    main()
