## Building the next step

Each step of your room after the first takes coins and practice together, so coins alone cannot rush one. The next step stands beside your room as scaffolding, and you press it to build.

### What each step asks for

| Step | Coins | Practice it asks for |
|---|---|---|
{% for s in quartersGuide.steps %}{% if s.coins %}| {{ s.name }} | {{ s.coinsText }} | {{ s.needsText }} |
{% endif %}{% endfor %}
The practice is a set of [achievements](/guide/achievements/) named in the table, such as Ten days of practice. You earn them by typing on enough different days and for enough hours. They count different days, not a streak, so a day off does not undo them.

{% guideChart "Coins each step costs", quartersGuide.stepCoins | chartRows("name", "coins"), "coins", "Step" %}

### How to build it

{% guideFlow "How a step gets built" %}
coins: Enough coins?
practice: Its achievements | earned?
build: Press the | scaffolding
built: Step built [strong]
coins -> build
practice -> build
build -> built
- The step needs its coins and its achievements, both at once.
- The scaffolding beside your room fills with planks as your coins and practice come closer to the step.
- When both are met, press the scaffolding and then the button that says Build, with the step's name after it.
- The step is yours, and its coins are spent once.
{% endguideFlow %}

1. Open [Your room](/you/room/) and press the scaffolding. A sheet titled with the step, such as **Next: the Hut**, lists what the step needs, with each achievement marked done or not.
2. When both coins and achievements are met, the button, such as **Build the Hut**, is ready. Press it.
3. The coins are spent at once, and the new step stands in place of the old one.

Your coins come from missions, achievements, and supply drops. [GuerillaCoin](/guide/guerillacoin/) says how they are earned.

### What building keeps and gives

No step is ever lost, and what you placed stays in its place. Building the Hut lets you choose a first pet, free: see [Pets](/guide/pets/). A step also opens new places in the room and holds more trophies: [Your room](/guide/your-quarters/) lists them.

At Field headquarters there is no next step, and no scaffolding stands beside it.
