# MNIST DCGAN pipeline

This directory contains the training and ONNX export scripts for the browser's
28 × 28 digit model. Training writes static artifacts directly into `public/`;
no backend is needed to serve them.

## Setup

From the project root, create and activate a virtual environment, then install
the pipeline dependencies:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r ml\requirements.txt
```

The first training run downloads the 60,000-image MNIST training split into
`ml/data/`.

## Train on CPU

```powershell
python ml\dcgan_mnist.py --device cpu --epochs 10
```

The default run uses batches of 128, saves one fixed-noise 8 × 8 sample sheet
per epoch, and updates these static outputs as it trains:

- `public\data\losses.json`
- `public\samples\epoch_001.png` and `public\samples\index.json`
- `public\models\g.pth`

On a recent laptop CPU, allow roughly 20–90 minutes for ten epochs; the first
run also spends time downloading MNIST. Actual time varies with processor,
thermal limits, and storage. Use `--epochs`, `--batch-size`, and
`--sample-every` to adjust the run. On Windows, the default `--workers 0`
avoids multiprocessing startup overhead.

## Export and verify ONNX

After training:

```powershell
python ml\export_onnx.py
```

The exporter loads `public\models\g.pth`, writes `public\models\g.onnx`, runs
the graph with ONNX Runtime on CPU, and compares its output with PyTorch using
absolute tolerance `1e-5` and relative tolerance `1e-4`.

Run the site and open `/build` to inspect the losses and epoch sample sheets.
The checked-in starter loss file is explicitly marked illustrative; training
replaces it with measured epoch averages, and the page switches to the
trained-data label automatically. The Digit Maker route consumes `g.onnx` in a
later delivery step.
