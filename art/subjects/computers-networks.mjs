/* How computers work, unit 5: Networks (plans/stories-and-courses.md). Its words and its drawing are in
   art/stories/networks.mjs; here are its terms, its check, and its sources. Mistakes that these pages hold,
   and that no line may repeat, are in notes/boards/stories/subject-computers.md. */
import { story, scene } from "../stories/networks.mjs";

const read = "2026-12-24";
const S = (title, publisher, url) => ({ title, publisher, url, read });
export const unit = {
  id: "computers-networks", story, scene,
  lines: [["GLOSSARY"], ["HELP", "GLOSSARY"], ["GLOSSARY", "PACKETS"], ["GLOSSARY", "ORDER"], ["PACKETS", "GLOSSARY"], ["GLOSSARY", "PACKETS"], ["GLOSSARY", "ORDER"], ["ORDER"], ["ORDER"], ["GLOSSARY"], ["NAMES", "GLOSSARY"], ["SEA"]],
  terms: [
    { term: "network", means: "Two or more computers that can send bits to each other.", line: 1, from: ["GLOSSARY"] },
    { term: "Internet", means: "The network of networks that reaches around the world. The web is one of the things that use it.", line: 2, from: ["HELP", "GLOSSARY"] },
    { term: "address", means: "The number of a computer on a network, such as 192.0.2.7.", line: 3, from: ["GLOSSARY", "PACKETS"] },
    { term: "packet", means: "A small part of a message, with an address on it, that is sent by itself.", line: 4, from: ["GLOSSARY", "PACKETS"] },
    { term: "router", means: "A computer that joins networks. It reads the address on a packet and passes the packet on.", line: 6, from: ["GLOSSARY"] },
    { term: "protocol", means: "A set of rules that computers follow to exchange messages.", line: 10, from: ["GLOSSARY"] },
  ],
  check: [
    { term: "network", ask: "What do we call 2 or more computers that can send bits to each other?", keys: [[["network", "networks"]]], not: ["what"], answer: "a network", why: "Two computers and a cable between them are enough.", from: ["GLOSSARY"] },
    { term: "packet", ask: "A message was cut into 4 packets. Packets 3, 1, and 4 have come. Which one is missing?", keys: [[["2", "two"]]], not: ["which", "or"], answer: "2", why: "The numbers show what is lost, and the sender can send a new copy.", from: ["ORDER"] },
    { term: "router", ask: "What do we call the computer that reads the address on a packet, and passes the packet on?", keys: [[["router", "routers"]]], not: ["what"], answer: "a router", why: "Each router passes it on to the next, until it is there.", from: ["GLOSSARY"] },
    { term: "Internet", ask: "Is the Internet the same thing as the web?", keys: [[["no", "nope", "it is not", "it isnt", "different"]]], not: ["yes", "idea"], answer: "no", why: "The web is pages, and it is one of many things that use the Internet.", from: ["HELP"] },
    { term: "address", ask: "A packet has this on it: 192.0.2.7. What do we call that number?", keys: [[["address", "addresses"]]], not: ["what"], answer: "an address", why: "It says which computer the packet is for.", from: ["GLOSSARY", "PACKETS"] },
    { term: "protocol", ask: "What do we call a set of rules that computers follow to exchange messages?", keys: [[["protocol", "protocols"]]], not: ["what"], answer: "a protocol", why: "Because they follow the same rules, computers of every kind can take part.", from: ["GLOSSARY"] },
  ],
  sources: {
    GLOSSARY: S("Internet Users' Glossary (RFC 1983)", "RFC Editor", "https://www.rfc-editor.org/rfc/rfc1983"),
    PACKETS: S("Internet Protocol (RFC 791)", "RFC Editor", "https://www.rfc-editor.org/rfc/rfc791"),
    ORDER: S("Transmission Control Protocol (RFC 9293)", "RFC Editor", "https://www.rfc-editor.org/rfc/rfc9293"),
    NAMES: S("Domain Names, Concepts and Facilities (RFC 1034)", "RFC Editor", "https://www.rfc-editor.org/rfc/rfc1034"),
    HELP: S("Help and FAQ", "W3C", "https://www.w3.org/help/"),
    SEA: S("Diving Deeper: Planning Ocean Uses", "NOAA", "https://oceanservice.noaa.gov/podcast/jan14/dd55-ocean-uses.html"),
  },
  read: { day: read, by: "a second reader who had not written it" },
};
