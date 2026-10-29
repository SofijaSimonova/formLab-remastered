INSERT INTO exercise (name,
                      description,
                      instructions,
                      tracking_type,
                      animation_reference)
VALUES ('Dumbbell Front Raise',
        'A dumbbell shoulder isolation exercise targeting the front of the shoulders.',
        'Stand with a dumbbell in each hand in front of your thighs. Raise your arms straight in front of you until approximately shoulder height, then lower them under control.',
        'WEIGHT',
        'dumbbell_front_raises');

INSERT INTO exercise_body_part (exercise_id, body_part_id)
SELECT e.id, bp.id
FROM exercise e
         JOIN body_part bp ON bp.name = 'Shoulders'
WHERE e.name = 'Dumbbell Front Raise';

INSERT INTO exercise_equipment (exercise_id, equipment_id)
SELECT e.id, eq.id
FROM exercise e
         JOIN equipment eq ON eq.name = 'Dumbbell'
WHERE e.name = 'Dumbbell Front Raise';

INSERT INTO exercise_tag (exercise_id, tag_id)
SELECT e.id, t.id
FROM exercise e
         JOIN tag t ON t.name IN ('Upper Body', 'Isolation')
WHERE e.name = 'Dumbbell Front Raise'
ON CONFLICT (exercise_id, tag_id) DO NOTHING;
