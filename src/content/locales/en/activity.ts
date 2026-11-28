import type { Messages } from '@/i18n/messages'

/** English dictionary (activity). `{name}` is the application or source name, inserted as plain text. */
export const activity: Messages['activity'] = {
  assessment: {
    'read-source-code': {
      m1: 'Reading the source code of {name}…',
      m2: 'Walking through the modules and programs of {name} for code analysis…',
      m3: 'Indexing the source code of {name}…',
    },
    'read-documentation': {
      m1: 'Reading the technical documentation of {name}…',
      m2: 'Reviewing the existing manuals and diagrams of {name}…',
      m3: 'Extracting the rules described in the documentation of {name}…',
    },
    'understand-architecture': {
      m1: 'Understanding the architecture of {name}…',
      m2: 'Identifying the layers, components and integrations of {name}…',
      m3: 'Mapping the data flow of the {name} architecture…',
    },
    'evaluate-dependencies': {
      m1: 'Evaluating the technology dependencies of {name}…',
      m2: 'Detecting outdated libraries and versions in {name}…',
      m3: 'Analyzing external dependencies and compatibility of {name}…',
    },
    'evaluate-rules': {
      m1: 'Evaluating the modernization rules that apply to {name}…',
      m2: 'Comparing {name} against the modernization rules…',
      m3: 'Prioritizing the modernization rules for {name}…',
    },
    'identify-technical-debt': {
      m1: 'Identifying the technical debt of {name}…',
      m2: 'Estimating the effort of the technical debt in {name}…',
      m3: 'Classifying the technical debt findings of {name}…',
    },
    'generate-recommendations': {
      m1: 'Generating modernization recommendations for {name}…',
      m2: 'Ordering the modernization recommendations for {name}…',
      m3: 'Drafting the modernization path for {name}…',
    },
    'generate-report': {
      m1: 'Generating the assessment report for {name}…',
      m2: 'Consolidating the results in the report for {name}…',
      m3: 'Formatting the assessment report for {name}…',
    },
  },
  generation: {
    'analyze-requirements': {
      m1: 'Analyzing the business requirements of {name}…',
      m2: 'Interpreting the objectives and features of {name}…',
      m3: 'Prioritizing the business requirements of {name}…',
    },
    'define-architecture': {
      m1: 'Defining the architecture of {name}…',
      m2: 'Selecting the architecture components of {name}…',
      m3: 'Validating the architecture structure of {name}…',
    },
    'design-data': {
      m1: 'Designing the data structures of {name}…',
      m2: 'Defining the data entities and relationships of {name}…',
      m3: 'Normalizing the data model of {name}…',
    },
    'generate-synthetic-data': {
      m1: 'Generating synthetic data for {name}…',
      m2: 'Creating sample records with synthetic data for {name}…',
      m3: 'Checking the consistency of the synthetic data of {name}…',
    },
    'create-screens': {
      m1: 'Creating the screens of {name}…',
      m2: 'Composing the views and navigation of the {name} screens…',
      m3: 'Adjusting the layout of the {name} screens…',
    },
    'implement-logic': {
      m1: 'Implementing the business logic of {name}…',
      m2: 'Connecting the forms and rules of the {name} logic…',
      m3: 'Programming the searches and filters of the {name} logic…',
    },
    'refine-ux': {
      m1: 'Refining the UI/UX of {name}…',
      m2: 'Adjusting the spacing and accessibility of the {name} interface…',
      m3: 'Reviewing the mobile and desktop experience of {name}…',
    },
    'validate-functionality': {
      m1: 'Validating the functionality of {name}…',
      m2: 'Running functionality checks on {name}…',
      m3: 'Confirming the main flows of {name}…',
    },
    'generate-application': {
      m1: 'Generating the final application of {name}…',
      m2: 'Packaging the final application of {name} into a single file…',
      m3: 'Verifying the final application file of {name}…',
    },
    'prepare-cloud-architecture': {
      m1: 'Preparing the proposed cloud architecture for {name}…',
      m2: 'Linking the AWS services of the {name} cloud architecture…',
      m3: 'Estimating the costs of the {name} cloud architecture…',
    },
  },
}
