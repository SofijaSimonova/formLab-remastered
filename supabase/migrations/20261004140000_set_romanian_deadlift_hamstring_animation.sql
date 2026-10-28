UPDATE exercise_focus_variation v
SET animation_reference = 'romanian_deadlift_hamstring_focused'
FROM exercise e,
     body_part bp
WHERE v.exercise_id = e.id
  AND v.focus_body_part_id = bp.id
  AND e.name IN (
                 'Barbell Romanian Deadlift',
                 'Dumbbell Romanian Deadlift'
    )
  AND bp.name = 'Hamstrings';

UPDATE exercise_focus_variation v
SET animation_reference = 'romanian_deadlift_glute_focused'
FROM exercise e,
     body_part bp
WHERE v.exercise_id = e.id
  AND v.focus_body_part_id = bp.id
  AND e.name IN (
                 'Barbell Romanian Deadlift',
                 'Dumbbell Romanian Deadlift'
    )
  AND bp.name = 'Glutes';
