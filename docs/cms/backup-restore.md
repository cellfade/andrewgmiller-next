# Verify an independent Studio backup

Studio stores each public snapshot separately from its current draft. The backup needs both. Database backup is distinct from rolling back app code or DNS. Restoring a database should never be part of an automatic deployment rollback.

## Rehearse on disposable infrastructure first

1. In an isolated preview, create a synthetic entry and publish it. Edit the headline and body without publishing again. Record the visible title on the public URL and the different title in signed-in draft preview. Record the entry ID, section, slug and published revision. Do not copy access keys into the notes.
2. From a trusted machine, temporarily select the read-only backup role using a PostgreSQL service profile called `portfolio_backup`. Keep profiles and credentials outside this repository. Use the provider's direct TLS-verified connection, not a transaction pooler. Keep the dump in private, encrypted storage; it contains unpublished work.
3. Verify the service identity before exporting. Use a PostgreSQL client at least as new as the server. Export exactly the portable content table, not contact or login counters:

   ```sh
   umask 077
   psql 'service=portfolio_backup' -X -c 'select current_database(), current_user;'
   pg_dump --dbname='service=portfolio_backup' --format=custom \
     --table=public.portfolio_entries --no-owner --no-privileges \
     --file=portfolio-content.dump
   pg_restore --list portfolio-content.dump
   sha256sum portfolio-content.dump
   ```

4. Create an empty, separate rehearsal database. Select it with a distinct `portfolio_restore_sandbox` profile and confirm the database and user before running the restore. Never restore over the original, add `--clean` or point a public deployment at imported private content.

   ```sh
   psql 'service=portfolio_restore_sandbox' -X -c 'select current_database(), current_user;'
   pg_restore --dbname='service=portfolio_restore_sandbox' \
     --single-transaction --exit-on-error --no-owner --no-privileges \
     portfolio-content.dump
   ```

5. Run the same app commit privately with the restored database and a separate owner key. Apply both runtime schemas and scoped role grants, including the read-only public-view role, before attempting UI sign-in. Check that the original public headline, newer private draft, URL, revision and timestamp survive. Confirm signed-out preview remains inaccessible. Record the test commit, backup checksum, elapsed time and result. Do not upload the dump as QA evidence.
6. Rehearse app rollback separately: restore the prior **preview** build or restart it with the same compatible preview database. Verify the content and public paths again. Before any DNS cutover, record the original apex and www targets plus the time and procedure to restore them. Preserve email records. Keep Framer running until the owner signs off.

For a real incident, stop and identify whether code, DNS or content is at fault before selecting a rollback. Restore data to a clean database first. Review divergence and get owner approval before replacing the live runtime connection; the backup may not include newer writes.
