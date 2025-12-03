export interface Question {
  text: string;
  type: 'checkbox' | 'rating';
  scale?: number[];
}

export interface Category {
  type: 'R' | 'I' | 'A' | 'S' | 'E' | 'C';
  questions: string[];
}

export interface Section {
  id: string;
  title: string;
  answer_type: 'checkbox' | 'rating';
  categories: Category[];
}

export interface TestStructure {
  sections: Section[];
}

export const testStructure: TestStructure = {
  "sections": [
    {
      "id": "activities",
      "title": "Interests: Activities",
      "answer_type": "checkbox",
      "categories": [
        {
          "type": "R",
          "questions": [
            "Plant and maintain trees and shrubs, cultivate the soil",
            "Make electrical or electronic repairs",
            "Sew",
            "Repair cars",
            "Build objects with wood",
            "Drive a truck or a tractor",
            "Move furniture and belongings",
            "Maintain or repair plumbing, ventilation and heating systems",
            "Work with animals",
            "Work outdoors (be exposed to wind, rain, sun)",
            "Work with machinery",
            "Prepare meals, banquets",
            "Work with tools such as screwdrivers, scissors, pliers, etc.",
            "Paint rooms, buildings and houses",
            "Take a mechanical drawing course"
          ]
        },
        {
          "type": "I",
          "questions": [
            "Read scientific or specialized magazines",
            "Study animal behaviour",
            "Conduct chemical, geological analysis, etc., in a laboratory",
            "Diagnose diseases",
            "Take science courses (chemistry, biology, physics)",
            "Design a hydroelectric dam, a bridge, a highway, etc.",
            "Conduct scientific research to satisfy my curiosity",
            "Solve mathematical problems",
            "Draw a reforestation plan",
            "Produce a report on the economic development of a region",
            "Program Computers",
            "Plan patients care or treatment",
            "Research on ancient civilizations",
            "Discover new source of energy",
            "Experiment with new plant cultures"
          ]
        },
        {
          "type": "A",
          "questions": [
            "Write novels, newspaper articles, etc.",
            "Organize or perform in a play (theatre)",
            "Design furniture, house plans, interior decoration",
            "Create handicrafts (pottery, weaving, copper-enamelling, etc.)",
            "Play in a band",
            "Create a new hairstyle or design a new garment, etc.",
            "Do advertising or artistic photography",
            "Learn new languages",
            "Dream up a new comic strip",
            "Design and make floral arrangements",
            "Have your paintings exposed in an exhibition",
            "Write review of plays, films, books, etc.",
            "Decorate department store windows",
            "Enhance the environment",
            "Consider new ways of doing things"
          ]
        },
        {
          "type": "S",
          "questions": [
            "Meet with people to help them solve their personal problems",
            "Get involved in community social organizations (cooperatives, community radio, etc.)",
            "Work in a daycare centre",
            "Host a conference, a congress",
            "Work in an information booth",
            "Offer a telephone help-line (Tel-Aide)",
            "Consult people on their needs (polls, surveys, etc.)",
            "Exchange ideas with other people",
            "Caring for people with physical disabilities",
            "Lead a group",
            "Take care of a patient",
            "Help offenders to rehabilitate themselves",
            "Help people realize their potential",
            "Organize leisure activities",
            "Teach children, adolescents, adults"
          ]
        },
        {
          "type": "E",
          "questions": [
            "Sell a product or an idea",
            "Start a business",
            "Give lectures",
            "Buy for a departmental store",
            "Trade",
            "Manage staff",
            "Defend a cause",
            "Select candidates",
            "Get involved in social activities at work or in my neighbourhood",
            "Manage a financial company",
            "Launch a new product",
            "Found a consumer club, an environmental protection association, a paper-recycling activity",
            "Manage a special project",
            "Become involved in politics (municipal, school, provincial)",
            "Launch a promotional contest, an advertising campaign"
          ]
        },
        {
          "type": "C",
          "questions": [
            "Type or revise letters or reports",
            "Carry out clearly-defined tasks",
            "Use a variety of office equipment",
            "Audit financial reports",
            "Receive and make telephone calls",
            "File letters, reports, documents",
            "Be involved in regular activities",
            "Calculate to prepare reports or do bookkeeping",
            "Keep my work space in order",
            "Use a word processor to create documents",
            "Keep a filing system (archives, library, office, etc.)",
            "Take inventories and place orders",
            "Operate a cash register in a commercial or financial establishment",
            "Write minutes of meetings",
            "Prepare expense accounts"
          ]
        }
      ]
    }
  ]
};
