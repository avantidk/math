insert into auth.users(id,email,raw_app_meta_data,raw_user_meta_data) select ('00000000-0000-0000-0000-0000000000'||lpad(n::text,2,'0'))::uuid, e, '{"provider":"google"}', jsonb_build_object('full_name',nm) from (values (1,'ankitkamboj@avantifellows.org','Ankit Kamboj'),(2,'staff@avantifellows.org','Staff Person'),(3,'teach@gmail.com','Free Teacher'),(4,'stud@gmail.com','Free Student'),(5,'prem@gmail.com','Premium Student'),(6,'norole@gmail.com','No Role')) v(n,e,nm);
insert into auth.identities(user_id,provider,identity_data) select id,'google',jsonb_build_object('email',email,'email_verified',true) from auth.users where email like '%avantifellows%';
update profiles set role='teacher', school='Avanti School', school_approved=true where email like '%avanti%' or email like 'teach%';
update profiles set role='student', school='Not in School', class='12',stream='JEE', category='General',gender='Male' where email like 'stud%' or email like 'prem%';
insert into payments(user_id,order_id,amount_paise) select id,'o1',29900 from profiles where email like 'prem%';
select grant_premium('o1','p1',29900);
select allowlist_add('AV001','2008-01-02','Avanti Kid','JNV X','12','JEE','SC','Female');
select avanti_verify('AV001','2008-01-02','1.1.1.1');
insert into auth.users(id,email,raw_app_meta_data) values('00000000-0000-0000-0000-000000000007','avanti-av001@students.avanti-id.local','{"provider":"email"}');
