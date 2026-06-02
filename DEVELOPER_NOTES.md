# Developer Notes

## System Dependencies

### Notebook Rendering
The notebook submission flow uses `nbconvert` to render `.ipynb` files to HTML.
You must have Python 3 and `nbconvert` installed on your system:

```bash
# Install nbconvert via pip
pip install nbconvert
```

If `nbconvert` is missing, the submission API will return a `500 NBCONVERT_MISSING` error.

## Database
We use Drizzle ORM with PostgreSQL.

- `npm run db:generate`: Generate migrations
- `npm run db:migrate`: Run migrations
- `npm run db:studio`: Open Drizzle Studio

## Storage
Files are stored in Cloudflare R2. Ensure the following environment variables are set:
- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET_NAME`
- `R2_PUBLIC_URL`
