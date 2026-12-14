## Course stages

The course is divided into stages, each with a name, a purpose, and a speed it asks for. The lessons page lists them in the order they are taught, and you may open any of them at any time.

### How the stages are numbered

The course has {{ course.stageCount }} stages, numbered in the order they are taught: Stage 1 is {{ lessonStages[0].name }}. The lessons page and its information box name each as "Stage 1: Home row" and so on. A lesson has a number of its own, its place in the course, from 1 to {{ course.lessonCount | num }}.

### How many lessons each stage has

{% set stageRows = [] %}{% for s in lessonStages %}{% set stageRows = (stageRows.push(["Stage " + s.num, s.lessons.length]), stageRows) %}{% endfor %}
{% guideChart "Lessons in each stage of the course", stageRows, "lessons", "Stage" %}

### What each stage teaches

| Stage | Lessons | Speed to pass | What it teaches |
| --- | --- | --- | --- |
{% for s in lessonStages %}| {{ s.label }} | {{ s.lessons.length }} | {{ s.pass[1] }} wpm | {{ s.desc }} |
{% endfor %}
Every stage asks {{ course.passAcc }}% accuracy. The speed rises from {{ course.passWpm }} wpm in the first stage to {{ course.passWpmLast }} wpm in the last. See [Passing a lesson](/guide/passing-a-lesson/).

### How a stage shows your progress

On the [lessons page](/lessons/), each stage row says how many lessons it has. Once you have passed some, it says how many, such as "3/{{ lessonStages[0].lessons.length }} passed", and "Passed" when you have passed them all. A dot marks the stage of your next lesson. **Filters** can show one stage at a time.

### What a stage earns

Passing every lesson of a stage earns that stage's achievement, named "Stage 2 cleared" and so on. The first stage's is named "Home row complete".

### Reviews between lessons

A short review comes after every fifth lesson of the course. It is built from the keys taught so far, so it belongs to no stage and counts toward none. See [Passing a lesson](/guide/passing-a-lesson/#reviews-and-missed-lessons).
