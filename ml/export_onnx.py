from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import onnx
import onnxruntime as ort
import torch

from dcgan_mnist import Generator, NOISE_DIM


ROOT = Path(__file__).resolve().parents[1]


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Export and verify the trained MNIST Generator.")
    parser.add_argument(
        "--checkpoint",
        type=Path,
        default=ROOT / "public" / "models" / "g.pth",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT / "public" / "models" / "g.onnx",
    )
    parser.add_argument("--atol", type=float, default=1e-5)
    parser.add_argument("--rtol", type=float, default=1e-4)
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    if not args.checkpoint.is_file():
        raise FileNotFoundError(
            f"Generator checkpoint not found at {args.checkpoint}. Train it first with ml/dcgan_mnist.py."
        )

    checkpoint = torch.load(args.checkpoint, map_location="cpu", weights_only=True)
    state_dict = checkpoint.get("state_dict", checkpoint) if isinstance(checkpoint, dict) else checkpoint
    if not isinstance(state_dict, dict):
        raise ValueError("Checkpoint must contain a Generator state dictionary.")

    generator = Generator(noise_dim=NOISE_DIM).cpu()
    generator.load_state_dict(state_dict, strict=True)
    generator.eval()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    sample_noise = torch.randn(2, NOISE_DIM, 1, 1)

    torch.onnx.export(
        generator,
        sample_noise,
        args.output,
        input_names=["z"],
        output_names=["image"],
        dynamic_axes={"z": {0: "batch"}, "image": {0: "batch"}},
        opset_version=17,
        do_constant_folding=True,
        dynamo=False,
    )

    onnx_model = onnx.load(args.output)
    onnx.checker.check_model(onnx_model)
    session = ort.InferenceSession(
        str(args.output),
        providers=["CPUExecutionProvider"],
    )
    expected = generator(sample_noise).detach().cpu().numpy()
    actual = session.run(["image"], {"z": sample_noise.numpy()})[0]
    np.testing.assert_allclose(actual, expected, atol=args.atol, rtol=args.rtol)
    maximum_error = float(np.max(np.abs(actual - expected)))
    print(f"ONNX output verified: max absolute error {maximum_error:.8f}")
    print(f"saved model: {args.output}")


if __name__ == "__main__":
    main()
