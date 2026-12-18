#!/usr/bin/env bash
# 本番サーバーで実行する：最新のコードを取ってきて、本番用の構成で作り直す
# 使い方：bash deploy.sh
set -euo pipefail

cd "$(dirname "$0")"

COMPOSE="docker compose -f compose.prod.yml --env-file .env.production"

git pull
# メモリ1GBのサーバーなので、箱は同時に作らず1つずつ作る（同時だとメモリ不足で DB が止まったため）
$COMPOSE build migrate
$COMPOSE build app
$COMPOSE up -d
$COMPOSE ps
