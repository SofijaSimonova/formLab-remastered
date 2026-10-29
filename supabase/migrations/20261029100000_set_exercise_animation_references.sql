UPDATE exercise e
SET animation_reference = v.animation_reference
FROM (VALUES ('Dumbbell Lateral Raise', 'lateral_raises'),
             ('Hammer Curl', 'hammer_curls'),
             ('Dumbbell Curl', 'dumbbell_biceps_curls'),
             ('Barbell Curl', 'barbell_bicep_curl'),
             ('Pendlay Row', 'pendlay_row'),
             ('Barbell Row', 'barbell_row'),
             ('Push-Up', 'push_up'),
             ('Plank', 'plank'),
             ('Bodyweight Squat', 'bodyweight_squat')) AS v(name, animation_reference)
WHERE e.name = v.name;
