import { readFileSync } from 'node:fs'
// Disposable transactional copy. No Auth writes or real customer IDs.
const text = (f) => readFileSync('backend/' + f + '.sql', 'utf8')
const test = (text('schema').split('insert into storage.buckets')[0] + text('test') + 'rollback;')
  .replaceAll('references auth.users on delete cascade', '')
  .replaceAll('references auth.users', '')
  .replaceAll('dsea_private', 'dsea_fixture_v01')
  .replaceAll('public.dsea_', 'public.dsea_fixture_v01_')
console.log(test)
