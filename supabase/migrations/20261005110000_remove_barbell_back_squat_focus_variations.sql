DELETE FROM exercise_focus_variation v
USING exercise e
WHERE v.exercise_id = e.id
  AND e.name = 'Barbell Back Squat';
