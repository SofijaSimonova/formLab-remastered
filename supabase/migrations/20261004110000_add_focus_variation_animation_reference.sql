ALTER TABLE exercise_focus_variation
    ADD COLUMN IF NOT EXISTS animation_reference VARCHAR(255);

UPDATE exercise_focus_variation v
SET animation_reference = 'bulgarian_split_squat_glute_focused'
FROM exercise e,
     body_part bp
WHERE v.exercise_id = e.id
  AND v.focus_body_part_id = bp.id
  AND e.name = 'Bulgarian Split Squat'
  AND bp.name = 'Glutes';
