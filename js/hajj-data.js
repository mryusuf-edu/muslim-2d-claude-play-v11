'use strict';
/* Daniel's Hajj: the eighteen stops of his group's journey, the reviewer's ledger with its sources, and the art notes.
   Carried unchanged from Daniel's Life v1.1.3 (pilgrimage.js, faith.js, pilgrim-calendar.js). Qualified religious review pending. */
G.HAJJ = {
  "stage": "Carried from Daniel’s Life v1.1.3: pilgrimage.js (stations), faith.js (review ledger, sources, art notes), pilgrim-calendar.js (days).",
  "status": "Ordinary Hajj is a travel narrative. Teaching drafts and sources are for the reviewer. Qualified religious review pending; not approved for public instruction.",
  "stations": [
    {
      "id": "approach",
      "title": "Makkah · City approach",
      "place": "sanctuary",
      "caption": "Beyond the street, the open arcade leads into Masjid al-Haram.",
      "action": "Enter the sanctuary",
      "review": "entry",
      "kind": "stop",
      "day": 6
    },
    {
      "id": "umrah-tawaf",
      "title": "ʿUmrah · Ṭawāf",
      "place": "sanctuary",
      "caption": "Daniel begins beside the Black Stone corner, with the Kaaba to his left.",
      "action": "Follow the seven circuits",
      "review": "first-tawaf",
      "kind": "tawaf",
      "day": 6
    },
    {
      "id": "umrah-sai",
      "title": "ʿUmrah · Saʿī",
      "place": "sanctuary",
      "caption": "The passage starts at Safa. Each crossing counts once. The seventh ends at Marwah.",
      "action": "Follow the seven lengths",
      "review": "first-sai",
      "kind": "sai",
      "day": 6
    },
    {
      "id": "umrah-trim",
      "title": "ʿUmrah · A trim in Makkah",
      "place": "lodging",
      "caption": "Daniel has his hair shortened. His ʿumrah is complete.",
      "action": "Stay in Makkah",
      "review": "trim",
      "kind": "stop",
      "day": 6
    },
    {
      "id": "ihram",
      "title": "8 Dhul-Hijjah · Renewed ihram",
      "place": "lodging",
      "caption": "At his lodging, Daniel enters ihram anew for Hajj.",
      "action": "Set out for Mina",
      "review": "mina8",
      "kind": "stop",
      "day": 8
    },
    {
      "id": "mina8",
      "title": "8 Dhul-Hijjah · Mina camp",
      "place": "tents",
      "caption": "His companions have found their tent in the long rows.",
      "action": "Stay with the group",
      "review": "mina8",
      "kind": "stop",
      "day": 8
    },
    {
      "id": "arafah",
      "title": "9 Dhul-Hijjah · ʿArafah",
      "place": "plain",
      "caption": "Daniel spends the day in worship on the plain. His companions leave after sunset.",
      "action": "Stay until sunset",
      "review": "arafah",
      "kind": "stop",
      "day": 9
    },
    {
      "id": "muzdalifah",
      "title": "After sunset · Muzdalifah",
      "place": "night",
      "caption": "The group spreads its bedding under the open night sky.",
      "action": "Rest until morning",
      "review": "muzdalifah",
      "kind": "stop",
      "day": 9
    },
    {
      "id": "mina10",
      "title": "10 Dhul-Hijjah · Jamrat al-ʿAqabah",
      "place": "jamarat",
      "caption": "On the tenth Daniel visits only Jamrat al-ʿAqabah, the last of the three.",
      "action": "Pause at al-ʿAqabah",
      "review": "mina10",
      "kind": "stop",
      "day": 10
    },
    {
      "id": "hady",
      "title": "10 Dhul-Hijjah · Hady",
      "place": "distribution",
      "caption": "After the sacrifice, portions of meat are wrapped for others. Daniel helps carry a parcel.",
      "action": "Share a parcel",
      "review": "mina10",
      "kind": "stop",
      "day": 10
    },
    {
      "id": "trim10",
      "title": "10 Dhul-Hijjah · Haircut",
      "place": "lodging",
      "caption": "Daniel has his hair cut. The group prepares to return to Makkah.",
      "action": "Return to the sanctuary",
      "review": "mina10",
      "kind": "stop",
      "day": 10
    },
    {
      "id": "ifadah",
      "title": "10 Dhul-Hijjah · Ṭawāf al-ifāḍah",
      "place": "sanctuary",
      "caption": "The same courtyard opens before him. Daniel remembers reading Malcolm X’s account after graduation.",
      "action": "Follow the seven circuits",
      "review": "mina10",
      "kind": "tawaf",
      "day": 10
    },
    {
      "id": "hajj-sai",
      "title": "10 Dhul-Hijjah · Hajj saʿī",
      "place": "sanctuary",
      "caption": "Back at Safa, Daniel begins the Hajj saʿī of his tamattuʿ journey.",
      "action": "Follow the seven lengths",
      "review": "mina10",
      "kind": "sai",
      "day": 10
    },
    {
      "id": "minadays",
      "title": "11 Dhul-Hijjah · Three Jamarat",
      "place": "jamarat",
      "caption": "After midday Daniel visits the first, middle and last Jamarat, in order.",
      "action": "Follow the three stops",
      "review": "minadays",
      "kind": "three",
      "day": 11
    },
    {
      "id": "mina12",
      "title": "12 Dhul-Hijjah · Three Jamarat",
      "place": "jamarat",
      "caption": "After midday his group returns to the three Jamarat.",
      "action": "Follow the three stops",
      "review": "minadays",
      "kind": "three",
      "day": 12
    },
    {
      "id": "mina13",
      "title": "13 Dhul-Hijjah · Additional day",
      "place": "jamarat",
      "caption": "Having stayed another night, the group visits the three Jamarat after midday.",
      "action": "Follow the three stops",
      "review": "minadays",
      "kind": "three",
      "day": 13
    },
    {
      "id": "farewell",
      "title": "Departure · Farewell ṭawāf",
      "place": "sanctuary",
      "caption": "Daniel returns to Masjid al-Haram before leaving Makkah.",
      "action": "Follow the seven circuits",
      "review": "farewell",
      "kind": "tawaf",
      "day": null
    },
    {
      "id": "homeward",
      "title": "Makkah · Homeward",
      "place": "sanctuary",
      "caption": "At the courtyard he folds his library page. He will tell his family about this journey.",
      "action": "Return home to the family",
      "review": "farewell",
      "kind": "stop",
      "day": null
    }
  ],
  "editions": {
    "alam": {
      "title": "The Rites of Hajj and ʿUmrah",
      "credit": "Abu Khadeejah ʿAbdul-Wāḥid Alam. Salafi Publications, 2024 web edition v2."
    },
    "ibn": {
      "title": "The Rituals of Hajj and ʿUmrah",
      "credit": "Ibn Taymiyyah. Abridged English edition with commentary and scholarly notes, AhleDhikr Publications, first edition, 2013/1434."
    }
  },
  "ledger": {
    "mina8": {
      "subject": "Tamattuʿ and the departure for Mina",
      "topics": "Proposed teaching review: the preceding ʿumrah, the interval in Makkah and entering ihram for Hajj before the day-eight journey.",
      "variation": "The three pilgrimage forms differ. Daniel’s itinerary assumes tamattuʿ after a completed ʿumrah. The reviewer should check the timing and wording for this premise.",
      "refs": [
        {
          "book": "alam",
          "printed": "22–26",
          "pdf": "27–31",
          "scope": "End of ʿumrah, the summary, renewed ihram, and departure from the residence."
        },
        {
          "book": "ibn",
          "printed": "46",
          "pdf": "47",
          "scope": "Chapter 3 distinguishes the pilgrimage forms."
        },
        {
          "book": "ibn",
          "printed": "120",
          "pdf": "121",
          "scope": "Chapter 9 introduces the eighth and entering ihram. Extended detail at the foot of the page is an editorial note."
        }
      ]
    },
    "arafah": {
      "subject": "The day at ʿArafah",
      "topics": "Proposed teaching review: travel after sunrise on the ninth and time for worship at ʿArafah.",
      "variation": "Alam describes the breadth of the place of standing. The game asks for no mountain ascent. Check the depiction of the plain and the language around time spent there.",
      "refs": [
        {
          "book": "alam",
          "printed": "27–28",
          "pdf": "32–33",
          "scope": "Travel on the ninth and the place of standing."
        },
        {
          "book": "ibn",
          "printed": "123",
          "pdf": "124",
          "scope": "Chapter 9, departure after sunrise and the section on the day of ʿArafah."
        }
      ]
    },
    "muzdalifah": {
      "subject": "Sunset departure and the night at Muzdalifah",
      "topics": "Proposed teaching review: departure from ʿArafah after sunset and the overnight stop at Muzdalifah.",
      "variation": "Alam describes an earlier departure for specified travelers under particular conditions. The journey follows Daniel’s group. Exception-specific advice awaits review.",
      "refs": [
        {
          "book": "alam",
          "printed": "30",
          "pdf": "35",
          "scope": "Departure after sunset, the stay, and the limited concession discussed in the text."
        },
        {
          "book": "ibn",
          "printed": "132",
          "pdf": "133",
          "scope": "Chapter 10 opens the journey from ʿArafah. The extended route narrative on this page is a note in this edition."
        }
      ]
    },
    "mina10": {
      "subject": "The tenth day",
      "topics": "Proposed teaching review: Jamrat al-ʿAqabah at Mina, sacrifice, shaving or shortening, tawaf al-ifadah and saʿi for Daniel’s selected itinerary.",
      "variation": "Alam describes more than one permissible order. Daniel’s travel sequence supplies no timing test or penalty. Review the proposed order, travel transition, wording and all visual choices.",
      "refs": [
        {
          "book": "alam",
          "printed": "31",
          "pdf": "36",
          "scope": "Jamrat al-ʿAqabah on the tenth."
        },
        {
          "book": "ibn",
          "printed": "137–138",
          "pdf": "138–139",
          "scope": "Chapter 11 and its first section on Jamrat al-ʿAqabah."
        },
        {
          "book": "alam",
          "printed": "32–33",
          "pdf": "37–38",
          "scope": "Sacrifice and shaving or shortening the hair."
        },
        {
          "book": "ibn",
          "printed": "143–145",
          "pdf": "144–146",
          "scope": "Main text on sacrifice and cutting the hair, with further distinctions in the notes."
        },
        {
          "book": "alam",
          "printed": "33–35",
          "pdf": "38–40",
          "scope": "Variation in timing and order, tawaf al-ifadah and saʿi."
        },
        {
          "book": "ibn",
          "printed": "152–153",
          "pdf": "153–154",
          "scope": "Section on tawaf and saʿi after leaving ʿArafah and distinctions between forms of Hajj."
        }
      ]
    },
    "minadays": {
      "subject": "The remaining Mina days",
      "topics": "Proposed teaching review: the nights at Mina, the tashriq days and their distinction from day ten.",
      "variation": "The source allows departure on the twelfth under the conditions it describes, or staying through the thirteenth. Daniel’s group plans the earlier departure. The other duration remains available in the reviewer’s evidence.",
      "refs": [
        {
          "book": "alam",
          "printed": "36–37",
          "pdf": "41–42",
          "scope": "The later Mina days and the two departure schedules."
        },
        {
          "book": "ibn",
          "printed": "157",
          "pdf": "158",
          "scope": "Chapter 12 on staying at Mina and the jamarat."
        }
      ]
    },
    "farewell": {
      "subject": "Farewell and the return home",
      "topics": "Proposed teaching review: the farewell tawaf before travel home, ending Daniel’s selected pilgrimage route.",
      "variation": "The books address particular exemptions and circumstances. Individual cases and detailed instruction remain outside Daniel’s travel dialogue. Madinah was an earlier, separate chapter.",
      "refs": [
        {
          "book": "alam",
          "printed": "38",
          "pdf": "43",
          "scope": "Farewell tawaf and conditions discussed by the author."
        },
        {
          "book": "alam",
          "printed": "42",
          "pdf": "47",
          "scope": "A separate section begins the discussion of visiting Madinah."
        },
        {
          "book": "ibn",
          "printed": "164",
          "pdf": "165",
          "scope": "The section on farewell tawaf before leaving Makkah."
        }
      ]
    },
    "entry": {
      "subject": "Entry into Makkah and the Masjid al-Haram",
      "topics": "Daniel arrives already in ihram for his ʿumrah. A city lane opens onto a single sanctuary.",
      "variation": "The illustrated approach is schematic. The abridged book discusses entering from different directions.",
      "refs": [
        {
          "book": "alam",
          "printed": "12",
          "pdf": "17",
          "scope": "Entering the Sacred Mosque."
        },
        {
          "book": "ibn",
          "printed": "87",
          "pdf": "88",
          "scope": "Chapter 8 opens with entry into Makkah and the mosque."
        }
      ]
    },
    "first-tawaf": {
      "subject": "The first ṭawāf of tamattuʿ",
      "topics": "The Kaaba stays on Daniel’s left. Seven circuits begin and end in line with the Black Stone corner and remain outside the Hijr.",
      "variation": "The animation abbreviates distance and time. Its pace does not teach the differences in pace, garment arrangement, prayer or supplication.",
      "refs": [
        {
          "book": "alam",
          "printed": "12–17",
          "pdf": "17–22",
          "scope": "Entry, Black Stone, left-sided orientation, seven circuits, Hijr and subsequent prayers."
        },
        {
          "book": "ibn",
          "printed": "89, 99",
          "pdf": "90, 100",
          "scope": "Chapter 8 on ṭawāf and its kinds, and the section on the first circuits."
        }
      ]
    },
    "first-sai": {
      "subject": "Saʿī between Safa and Marwah",
      "topics": "Daniel starts at Safa, completes seven one-way lengths, and finishes at Marwah. The same passage serves both pilgrimages.",
      "variation": "The route is compressed. It does not teach the full supplications or movement between the green markers. The English edition distinguishes its main text from its commentary on counting.",
      "refs": [
        {
          "book": "alam",
          "printed": "18–22",
          "pdf": "23–27",
          "scope": "Starting at Safa, each one-way crossing and the seventh ending at Marwah."
        },
        {
          "book": "ibn",
          "printed": "112–113",
          "pdf": "113–114",
          "scope": "Saʿī section with an extended editorial note on how to count a length."
        }
      ]
    },
    "trim": {
      "subject": "Shortening the hair at the end of ʿumrah",
      "topics": "Daniel has his hair shortened and spends the intervening time in Makkah before renewed ihram on the eighth.",
      "variation": "One man’s itinerary is depicted. Personal cases and hair-cutting instructions are outside this scene.",
      "refs": [
        {
          "book": "alam",
          "printed": "21–25",
          "pdf": "26–30",
          "scope": "The trim ends the first ʿumrah, before entering ihram for Hajj."
        },
        {
          "book": "ibn",
          "printed": "46",
          "pdf": "47",
          "scope": "Chapter 3 distinguishes the three pilgrimage forms including tamattuʿ."
        }
      ]
    }
  },
  "art": {
    "approach": "The city, mountains, gateway and single Kaaba occupy one original map.",
    "umrah-tawaf": "A continuous counterclockwise walking route around the one Kaaba and outside the low Hijr wall.",
    "umrah-sai": "Safa has a low warm rock enclosure in the south. Marwah has a wider gray-brown ridge in the north. An open side passage joins the courtyard.",
    "umrah-trim": "A barber’s seat and cloth in modest lodging, with a brief trim gesture.",
    "ihram": "Folded white cloth at the lodging marks renewed ihram for Hajj.",
    "mina8": "White conical tents and quiet footpaths in the Mina valley.",
    "arafah": "A broad daylight plain edged by distant slopes. The destination is on the plain.",
    "muzdalifah": "Open night ground, sleeping mats and lamps. The group rests under the sky.",
    "mina10": "The group visits the last Jamrah on the tenth. No throwing controls or score.",
    "hady": "The subsequent sharing of wrapped meat represents the hady. The animal and slaughter are not shown.",
    "trim10": "A chair, comb and brief haircut gesture before the return to the sanctuary.",
    "ifadah": "The same courtyard, Kaaba, entrance and paving as the first ṭawāf. Daniel remembers Malcolm X’s account.",
    "hajj-sai": "The identical Safa–Marwah passage with seven one-way lengths for Hajj.",
    "minadays": "The first, middle and last stops appear on one terrace. Daniel pauses in sequence after midday.",
    "mina12": "The three stops repeat on the twelfth. The player can leave that day or choose a third day.",
    "mina13": "The three stops repeat if the group stayed overnight.",
    "farewell": "Seven circuits of farewell ṭawāf use the original courtyard once more.",
    "homeward": "The last moment in Makkah takes place at the sanctuary before the family reunion."
  }
};
