ALTER TABLE exercise
    ADD COLUMN animation_reference VARCHAR(150);

ALTER TABLE equipment
    ADD COLUMN model_reference VARCHAR(150);

ALTER TABLE exercise_focus_variation
    DROP COLUMN IF EXISTS animation_reference;
