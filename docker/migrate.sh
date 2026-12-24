#!/bin/sh
set -eu

echo "Applying database migrations..."
./node_modules/.bin/prisma migrate deploy

if [ "${SEED_ON_EMPTY:-true}" = "true" ]; then
  user_count="$(node -e '
    const { PrismaClient } = require("@prisma/client");
    const prisma = new PrismaClient();
    prisma.user
      .count()
      .then((count) => console.log(count))
      .finally(() => prisma.$disconnect());
  ')"

  if [ "$user_count" = "0" ]; then
    echo "Empty database detected, running seed..."
    ./node_modules/.bin/prisma db seed
  else
    echo "Database already contains $user_count user(s), skipping seed."
  fi
fi
