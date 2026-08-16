FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

# Use lite deps for reliable Docker builds (MLP + lexicon fallbacks).
# Swap to requirements.txt for full TensorFlow / FinBERT / Torch.
COPY backend/requirements-lite.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt

COPY backend /app
COPY ml /app/ml

ENV PYTHONPATH=/app
ENV ML_MODELS_DIR=/app/ml/models
ENV SAMPLE_DATA_DIR=/app/ml/data

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
