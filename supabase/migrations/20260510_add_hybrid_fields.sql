ALTER TABLE projects 
ADD COLUMN problem TEXT,
ADD COLUMN scope_no_do TEXT,
ADD COLUMN definition_of_done TEXT,
ADD COLUMN tools TEXT[],
ADD COLUMN next_action TEXT;
