insert into public.teams (short_code, name) values
('CSK', 'Chennai Super Kings'),
('RCB', 'Royal Challengers Bengaluru'),
('MI', 'Mumbai Indians'),
('KKR', 'Kolkata Knight Riders'),
('SRH', 'Sunrisers Hyderabad'),
('GT', 'Gujarat Titans'),
('LSG', 'Lucknow Super Giants'),
('RR', 'Rajasthan Royals'),
('PBKS', 'Punjab Kings'),
('DC', 'Delhi Capitals')
on conflict (short_code) do update
set name = excluded.name;
