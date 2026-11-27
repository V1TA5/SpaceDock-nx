FROM python:3.10 AS backend-dev
ENV PYTHONUNBUFFERED=1
RUN apt-get update && apt-get install -y aria2 && rm -rf /var/lib/apt/lists/*
RUN useradd -m -d /opt/spacedock -s /bin/bash spacedock
WORKDIR /opt/spacedock
ADD requirements-backend.txt ./
RUN pip3 install -r requirements-backend.txt
ADD . ./
RUN pip3 install -v ./

FROM backend-dev AS celery
ADD requirements-celery.txt ./
RUN pip3 install -r requirements-celery.txt

FROM backend-dev AS backend-prod
ADD requirements-prod.txt ./
RUN pip3 install -r requirements-prod.txt
