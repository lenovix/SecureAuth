npx prisma init
npx prisma migrate dev --name init_users_mfa_backup_codes
npx prisma generate
npx prisma migrate dev