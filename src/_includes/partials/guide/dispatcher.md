<h2 id="dispatcher">911 dispatcher</h2>

On the [911 dispatcher page](/dispatcher/), a made-up caller reports an emergency in your device's voice, and you type what you hear into a call taker's fields. It is typing practice in the shape of the work, not training for the job and no qualification for it.

There are {{ dispatcher.calls }} calls, each given a new made-up address, callback number, and caller's name every time it comes. The streets, numbers, and names are invented, and every phone number is in the range 555-0100 to 555-0199, which is kept for fiction. No call is a recording, none is graphic, and no call asks you to give instructions: the mode is taking the call only. Every call comes once before any comes again.

### Starting a call

Choose two things, then press **Take a call**:

- **Call:** **Normal** plays the call at the speed set under [Spoken words](/settings/#spoken-words), **Faster** a quarter faster, and **Once** at that speed with no **Play again**, as some call-taker tests play a call.
- **Names spelled in:** the caller spells their family name a letter at a time, in the {% for a in dispatcher.alphabets %}{% if not loop.first %} or the {% endif %}{{ a.name }} alphabet ({{ a.first }}){% endfor %}. Versions of the older police alphabet differ in a word or two.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "dispatcher", "phone", "The 911 dispatcher page on a phone: Take a call, the Call and Names spelled in choices, and a line that says how many calls there are.", "The 911 dispatcher page on a phone, above its Voice list." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "dispatcher", "computer", "The 911 dispatcher page on a computer: Take a call, the Call and Names spelled in choices, and a line that says how many calls there are.", "The 911 dispatcher page on a computer, above its Voice list." %}
{% endguideTab %}
{% endguideTabs %}

### The call taker's fields

The fields come in the order the national 911 call-processing standard (2026) sets for a call: where help is needed first, then the number to call back, then what happened and the details, and the caller's name last. <kbd>Tab</kbd> or <kbd>Enter</kbd> moves to the next field, and <kbd>Enter</kbd> in the last one sends.

{% for f in dispatcher.fields %}- **{{ f.label }}:** {{ f.hint }}.
{% endfor %}
The number the call came from shows above the fields, as **Number on screen**. When a caller gives another number, they say it twice, and the one they give is the callback number.

Type the address as the caller gives it: the house number, a direction if there is one, the street's name, its type, and a unit if there is one. The card shows the standard form for a mailing address, with each word abbreviated as below. You may type a word out or abbreviate it, so "Parkway" and "Pkwy" are the same, and so are "North" and "N". Capitals, periods, commas, and extra spaces do not count. The house number and the rest of the words must match.

| Said | Typed |
| --- | --- |
{% for t in dispatcher.directions %}| {{ t.word }} | {{ t.abbr }} |
{% endfor %}{% for t in dispatcher.types %}| {{ t.word }} | {{ t.abbr }} |
{% endfor %}{% for t in dispatcher.units %}| {{ t.word }} | {{ t.abbr }} |
{% endfor %}
### How a 911 call is scored

The clock starts with the call and stops at **Send**. A call is ready to send help only when its street address and its callback number match what the caller said, since the call-processing standard asks for both to be checked with the caller. A street's name of five letters or more may have one letter wrong, and help can still be sent, though the address earns half its points. A cross street the caller named and the record misses or gets wrong also costs the address half its points, but help can still be sent. Any other mistake in the street address or the callback number, a wrong house number or digit above all, and help can't be sent, whatever the points.

The points follow the sample score sheets of the national quality-assurance standard for emergency communications (2025). Each item is right or wrong and worth what those sheets give it, and the score is the share of the {{ dispatcher.possible }} points:

- **Address:** {{ dispatcher.points.address }}, with any cross street.
- **Callback number:** {{ dispatcher.points.callback }}.
- **What happened:** {{ dispatcher.points.what }}, for one of the call's key words.
- **How many need care:** {{ dispatcher.points.hurt }}, as a number or a word ("2", "two", "none").
- **Caller's name:** {{ dispatcher.points.name }}. The family name is spelled aloud, so it must match. The first name is only spoken, so a letter off, or two letters swapped, as in Jaime and Jamie, still counts. A wrong first name with the family name right earns half.
- **Every field, and the urgent detail:** {{ dispatcher.points.complete }}. Every field but Cross street and Hazards must hold something, and the urgent detail must be caught. Each call holds one detail the crews must not miss, such as a gas can in a burning shed or a gate code. It counts when its key words are in Hazards or in What happened, wherever you put it, and the card says whether you caught it.
- **Key words spelled right:** {{ dispatcher.points.accurate }}. A key word typed with a slip still counts as caught, but costs these points.

{% guideChart "What each part of a call is worth", [["Address", dispatcher.points.address], ["Callback number", dispatcher.points.callback], ["What happened", dispatcher.points.what], ["How many need care", dispatcher.points.hurt], ["Caller's name", dispatcher.points.name], ["Every field and detail", dispatcher.points.complete], ["Key words spelled right", dispatcher.points.accurate]], "points", "Part of the call" %}

The card shows the time beside the standard's target: {{ dispatcher.target.high }} seconds from the start of a call to help being ready to send when there is a threat to life, a serious injury, or a risk to property, and {{ dispatcher.target.other }} seconds for any other call. Your speed counts every character you typed, over the time from the start of the call, so listening counts too. The calls and your scores stay on this device and are not kept in your stats. The time you spend typing a call does count: it adds to the time you typed in Stats, and to Service.
