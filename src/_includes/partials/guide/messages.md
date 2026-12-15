## Messages

[Messages](/you/messages/), a row under You, lists every message you sent from the [contact page](/contact/), with my reply beside it. You need no account to have messages.

### What the list shows

Each message shows its reference and one of three words: **Sent**, which I have not answered yet, **Answered**, or **Closed**. Press a message to open its thread: your message as you sent it, then my replies. If I published a post from your message, the thread says so, and lists the changes on that post.

**Write a new message** at the foot of the list opens the contact page.

### Answering in a thread

While a thread is open, it has a **Your answer** box. A thread holds six messages: your first, and five more, from you and from me. The page says how many are left. A closed thread, or a full one, takes no more, and the page says so. To write again, send a new message.

{% if site.accounts.enabled %}
### Where your messages are kept

Signed in, your account keeps your messages, on every device you sign in on, and my reply puts a notice in your inbox. Signed out, this browser keeps a private key for each message, and the page says that clearing this browser loses them, unless you keep each private link.

**Add this browser's messages to your account** joins the messages you sent here signed out to the ones in your account. [Accounts](/guide/accounts/) says how to make one.
{% else %}
### Where your messages are kept

This browser keeps a private key for each message, and the page says that clearing this browser loses them, unless you keep each private link.
{% endif %}

### The private link

A message that this browser holds the key for has a private link that opens it on any device. Open the message, press **More**, the three dots beside the title, and choose **Copy private link**. Anyone who has the link can open the message, so keep it to yourself.

### Delete a message

Press **More** in a thread and choose **Delete**. The page asks you to type the word delete, then deletes the message at once, with every reply. It cannot be brought back, and whatever I published from the message comes down with it.

### How long a message is kept

{% if site.accounts.enabled %}A closed message is deleted 180 days after it closed. A message sent signed out is also deleted after 180 days without a visit to it. Deleting your account deletes every message in it.{% else %}A message is deleted 180 days after it closes, or after 180 days without a visit.{% endif %} The [privacy page](/privacy/) lists what is kept.
