/* Kyle Alexander Steen — original research author; AI-assisted unsigned draft. */
const terraTaxonomyData = {
  "schema": "terra-candidate-taxonomy-v1",
  "author": "Kyle Alexander Steen",
  "status": "Proposed classifications; no operational authorization",
  "edition": "Public educational examples",
  "families": [
    {
      "name": "Alchemy",
      "description": "Transformation and refinement"
    },
    {
      "name": "Mancies",
      "description": "Divination traditions and terminology"
    },
    {
      "name": "Urgies",
      "description": "Working and production"
    },
    {
      "name": "Kineses",
      "description": "Motion and manipulation"
    },
    {
      "name": "Pathies",
      "description": "Experience, feeling, and other context-specific meanings"
    },
    {
      "name": "Morphisms",
      "description": "Forms and mappings"
    },
    {
      "name": "Maturgies",
      "description": "Definition pending — HOLD"
    },
    {
      "name": "Sophies",
      "description": "Wisdom and philosophical enquiry"
    },
    {
      "name": "Logies",
      "description": "Organized enquiry and study"
    },
    {
      "name": "Nomies",
      "description": "Rules, methods and organization"
    },
    {
      "name": "Technics",
      "description": "Practical methods and craft"
    },
    {
      "name": "Architectures",
      "description": "System organization and structures"
    }
  ],
  "responsibilities": [
    "Transformation",
    "Observation",
    "Interaction",
    "Control",
    "Creation",
    "Verification"
  ],
  "records": [
    {
      "id": "P01",
      "term": "Alchemy",
      "context": "Historical interpretation",
      "meaning": "Historical practice and studies of materials; do not infer a physical effect.",
      "families": [
        "Alchemy"
      ],
      "responsibilities": [
        "Transformation",
        "Observation"
      ],
      "type": "historical",
      "disposition": "CLASSIFIED"
    },
    {
      "id": "P02",
      "term": "Geomancy",
      "context": "Historical interpretation",
      "meaning": "Divination tradition, considered as a cultural subject.",
      "families": [
        "Mancies"
      ],
      "responsibilities": [
        "Observation"
      ],
      "type": "historical",
      "disposition": "CLASSIFIED"
    },
    {
      "id": "P03",
      "term": "Theurgy",
      "context": "Historical interpretation",
      "meaning": "Religious or philosophical working; cultural description, no effect claim.",
      "families": [
        "Urgies",
        "Sophies"
      ],
      "responsibilities": [
        "Interaction"
      ],
      "type": "historical",
      "disposition": "CLASSIFIED"
    },
    {
      "id": "P04",
      "term": "Telekinesis",
      "context": "Fictional scenario",
      "meaning": "Movement attributed to a fictional ability; not a demonstrated ability.",
      "families": [
        "Kineses"
      ],
      "responsibilities": [
        "Control"
      ],
      "type": "fiction",
      "disposition": "CLASSIFIED"
    },
    {
      "id": "P05",
      "term": "Empathy",
      "context": "Psychological concept",
      "meaning": "Interpersonal understanding, without claiming to read private thoughts.",
      "families": [
        "Pathies",
        "Logies"
      ],
      "responsibilities": [
        "Interaction",
        "Observation"
      ],
      "type": "scientific",
      "disposition": "CLASSIFIED"
    },
    {
      "id": "P06",
      "term": "Metamorphosis",
      "context": "Biological concept",
      "meaning": "Changes of form in living organisms.",
      "families": [
        "Morphisms",
        "Logies"
      ],
      "responsibilities": [
        "Transformation",
        "Observation"
      ],
      "type": "scientific",
      "disposition": "CLASSIFIED"
    },
    {
      "id": "P07",
      "term": "Maturgies",
      "context": "Unresolved label",
      "meaning": "Independent definition and source are not yet established.",
      "families": [],
      "responsibilities": [],
      "type": "unknown",
      "disposition": "HOLD"
    },
    {
      "id": "P08",
      "term": "Philosophy",
      "context": "Philosophical discipline",
      "meaning": "Critical enquiry and reflection.",
      "families": [
        "Sophies"
      ],
      "responsibilities": [
        "Observation",
        "Verification"
      ],
      "type": "philosophical",
      "disposition": "CLASSIFIED"
    },
    {
      "id": "P09",
      "term": "Geology",
      "context": "Scientific discipline",
      "meaning": "Study of Earth materials and processes.",
      "families": [
        "Logies"
      ],
      "responsibilities": [
        "Observation",
        "Verification"
      ],
      "type": "scientific",
      "disposition": "CLASSIFIED"
    },
    {
      "id": "P10",
      "term": "Taxonomy",
      "context": "Classification method",
      "meaning": "Organization and study of concepts.",
      "families": [
        "Nomies",
        "Logies"
      ],
      "responsibilities": [
        "Creation",
        "Verification"
      ],
      "type": "scientific",
      "disposition": "CLASSIFIED"
    },
    {
      "id": "P11",
      "term": "Engineering",
      "context": "Technical discipline",
      "meaning": "Design and testing of practical systems.",
      "families": [
        "Technics",
        "Architectures"
      ],
      "responsibilities": [
        "Creation",
        "Verification"
      ],
      "type": "technological",
      "disposition": "CLASSIFIED"
    },
    {
      "id": "P12",
      "term": "Software architecture",
      "context": "Design concept",
      "meaning": "Organization of software components and their relationships.",
      "families": [
        "Architectures",
        "Technics"
      ],
      "responsibilities": [
        "Interaction",
        "Creation"
      ],
      "type": "technological",
      "disposition": "CLASSIFIED"
    }
  ]
};
if(typeof module==='object'&&module.exports)module.exports=terraTaxonomyData;
