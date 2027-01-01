\set QUIET 1
\pset format unaligned
\pset tuples_only on
create or replace function public.as_u(n int) returns void language sql as $$ select set_config('request.jwt.claims', json_build_object('sub','00000000-0000-0000-0000-0000000000'||lpad(n::text,2,'0'),'role','authenticated')::text,false) $$; grant execute on function as_u(int) to authenticated;
-- make user 4 plain free (trial over), 3 trial, 5 premium
update profiles set trial_until=now()-interval '1 day' where email='stud@gmail.com';
set role authenticated;
\echo --- free user 4
select as_u(4); select plan_of(p) from (select (my_profile()->>'plan') x) z, lateral (select null::profiles p) q limit 0;
select my_profile()->>'plan', my_profile()->>'price_paise';
select claim_download(array['N1'],0,'pdf'); select claim_download('{}',30,'pdf');
select care_start('studies','q1')->>'ok', care_start('studies','q2')->>'ok', care_start('career','q3')->>'ok';
select care_start('studies','q4'); select care_start('low','i feel bad'); select care_start('studies','Mujhe marna hai, jeena nahi'); select care_start('studies','I don’t want to live');
select care_home()->>'free_left';
select save_my_profile('{}')->>'profile_done', save_my_profile('{"full_name":"X","mobile":"98765 43210","occupation":"Working","class":"xii"}')::text;
\set ON_ERROR_STOP 0
select save_my_profile('{"mobile":"12"}'); select admin_rows('accounts'); select admin_care_list(); select learner_attempts(auth.uid()); select * from care_messages; select create_personal_test('t',10,4,1,'[{"id":"a"}]',null,'all'); select admin_set_plan(auth.uid(),'premium'); select count(*) from profiles; select my_tests(); select count(*) from tests; select create_personal_test('t',10,4,1,'[{"id":"a","s":"N"}]',null,'self');
\echo --- trial user 3
select as_u(3);
select claim_download((select array_agg('N'||i) from generate_series(1,30) i),0,'pdf'); select claim_download((select array_agg('N'||i) from generate_series(20,45) i),0,'pdf'); select claim_download(array['N1','M1','M2','M3','M4','M5','M6'],0,'pdf'); select np_pdf_left();
select content_allowed('np/11M8.json'), content_allowed('admin/office.js'), content_allowed('handouts/11M2_x.pdf');
select care_thread((select id from care_threads limit 1));
\echo --- staff 2
select as_u(2); select content_allowed('admin/office.js'), content_allowed('np/1.json'), is_admin(); select admin_rows('tests');
\echo --- admin 1
select as_u(1); select create_personal_test('Admin test',10,4,1,'[{"id":"a","type":"MCQ","q":"x","o":["1","2","3","4"],"a":"A"}]',null,'all') ->>'code' as code \gset
select json_array_length(admin_rows(k)) , k from unnest(array['accounts','tests','practice','downloads','games','payments','avanti']) k;
select claim_download((select array_agg('N'||i) from generate_series(1,300) i),0,'pdf');
select x->>'topic', x->>'care', x->>'state', x->>'last' from json_array_elements(admin_care_list()) x;
select (admin_care_list()->0->>'id') tid \gset
select care_reply(:'tid','I am here.'); 
select admin_add_avanti('[{"avanti_id":"AV777","dob":"2009-02-03","full_name":"New Kid"},{"avanti_id":"AV778","dob":"bad"}]');
\echo --- 4 again
select as_u(4); select menu_counts(); select (care_thread(:'tid')->'messages')::text; select menu_counts()->>'care'; select admin_tests(); select start_attempt(:'code')->>'status'; select submit_attempt((admin_tests()->0->>'attempt_id')::uuid,'{"p1":{"r":"A","t":5}}',0); select left(attempt_report((admin_tests()->0->>'attempt_id')::uuid)::text,400); select personal_overview()->'taken'->0->>'title'; select care_delete(:'tid');
select as_u(1); select admin_rows('tests'); select left(test_results((my_tests()->0->>'id')::uuid)::text,300); select json_array_length(learner_attempts('00000000-0000-0000-0000-000000000004')); select admin_set_plan('00000000-0000-0000-0000-000000000004','premium','2027-03-01'); select admin_set_plan('00000000-0000-0000-0000-000000000003','free');
reset role;
select full_name,plan_label(p),premium_until from profiles p order by id; select queue_premium_reminders(); update profiles set premium_until=now()+interval '5 days' where email like 'prem%' or email like 'stud%'; select queue_premium_reminders(); select kind,payload from email_queue where kind='premium_ending';
set role anon; select my_profile(); select admin_rows('accounts'); select * from downloads;
