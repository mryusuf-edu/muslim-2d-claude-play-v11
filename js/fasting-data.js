'use strict';
/* Daniel's fasting scenes and their inspected source editions. Carried unchanged from Daniel's Life v1.1.3 (fasting-data.js),
   including its spelling. Status as carried: wording, local timings and exceptions await qualified review. */
G.FASTING = {
  "stage": "2D-05",
  "release": "0.6",
  "scope": "Daniel's ordinary adult resident day. The private game uses a tabular calendar. Wording, local timings and exceptions await qualified review.",
  "sources": {
    "ramadan": "Anwar Wright, A Comprehensive Guide for the New Muslim, Hikmah, first edition (2018), printed 9 n. 1 and 35, PDF 10 and 36. The footnote corrects the foreword to true dawn.",
    "meals": "Ibn Hajar al-Asqalani, Bulugh al-Maram, Darussalam (2018), printed 209–212, PDF 210–213, reports 527–530 and 534–536.",
    "eid": "Abd al-Razzaq al-Badr, Important Lessons for Ramadan, Hikmah (2017), lesson 28, printed 269–272, PDF 270–273.",
    "concession": "Fatawa Regarding Fasting & Zakah, Darussalam, first edition (2002), printed 84–85, PDF 85–86. Ibn Baz answers the temporary-illness case. A separate Permanent Committee answer addresses continuing inability and means.",
    "voluntary": "Selected Riyadus-Saliheen, Darussalam, printed 483–484, PDF 484–485, reports 485, 486, 489. Bulugh al-Maram, printed 218–220, PDF 219–221, reports 556 and 558–564. Fatawa Regarding Fasting & Zakah, printed 141–142, PDF 142–143."
  },
  "beats": {
    "eve": {
      "title": "The night before the fast",
      "text": "Daniel sets an alarm for before Fajr. His neighbor has left dates by the door."
    },
    "suhoor": {
      "title": "Before dawn",
      "text": "The kitchen is quiet. A glass, a loaf and a few dates are on the table.",
      "choices": [
        "Pour water and break the bread",
        "Set out water and dates"
      ],
      "after": "The glass stands beside Daniel’s empty plate. There is still time before Fajr."
    },
    "day": {
      "title": "A fasting day",
      "text": "True dawn has arrived. Daniel puts his glass away. He can go about his day and return for sunset."
    },
    "iftar": {
      "title": "At sunset",
      "text": "It is time for Maghrib. The dates and water are on the table.",
      "choices": [
        "Take a date and drink water",
        "Break the fast with water"
      ],
      "after": "Daniel takes his first drink since dawn. A neighbor knocks with a covered bowl."
    },
    "eid": {
      "title": "His first Eid al-Fitr",
      "text": "On the morning of Shawwal, his neighbor is waiting by the door. There is room for Daniel at breakfast.",
      "choices": [
        "Carry a plate to breakfast",
        "Greet his neighbor at the door"
      ],
      "after": "His neighbor makes a place for him. Daniel keeps this memory of his first Ramadan."
    },
    "concession": {
      "title": "Two letters about illness",
      "text": "A reader describes a temporary illness that makes fasting too difficult. The letter says recovery is expected. Which question belongs with this letter?",
      "choices": [
        {
          "id": "temporary",
          "label": "When can the person make up the days after recovery?",
          "reply": "Daniel marks the answer about making up the missed days when able."
        },
        {
          "id": "distinct",
          "label": "Is this the other reader who is unable to recover?",
          "reply": "The second letter describes a different circumstance. Daniel reads the first letter again."
        }
      ],
      "later": "The second reader describes continuing inability. Daniel leaves the details of ability, means and the specific case for a qualified person."
    }
  }
};
