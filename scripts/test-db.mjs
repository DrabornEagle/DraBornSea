import { readFileSync } from 'node:fs'
// Disposable transactional copy. No Auth writes or real customer IDs.
const text = (f) => readFileSync('backend/' + f + '.sql', 'utf8')
const test = (
  text('schema').split('insert into storage.buckets')[0] +
  text('v02').split('begin;')[1].split('notify pgrst')[0] +
  text('v03').split('begin;')[1].split('notify pgrst')[0] +
  'create table dsea_private.test_photos(bucket_id text,name text);\n' +
  text('map_client').split('begin;')[1].split('notify pgrst')[0] +
  text('test') +
  'rollback;'
)
  .replaceAll('references auth.users on delete cascade', '')
  .replaceAll('references auth.users', '')
  .replaceAll('storage.objects', 'dsea_private.test_photos')
  .replaceAll('dsea_private', 'dsea_fixture_v03')
  .replaceAll('public.dsea_', 'public.dsea_fixture_v03_')
console.log(test)
