UPDATE exercise_focus_variation v
SET animation_reference = 'backwards_lunge_glute_focused'
FROM exercise e,
     body_part bp
WHERE v.exercise_id = e.id
  AND v.focus_body_part_id = bp.id
  AND e.name = 'Backwards Lunge'
  AND bp.name = 'Glutes';

UPDATE exercise_focus_variation v
SET animation_reference = 'backwards_lunge_quad_focused'
FROM exercise e,
     body_part bp
WHERE v.exercise_id = e.id
  AND v.focus_body_part_id = bp.id
  AND e.name = 'Backwards Lunge'
  AND bp.name = 'Quadriceps';
