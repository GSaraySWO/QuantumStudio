# Requirements Document

## Introduction

Quantum Studio is a frontend-only enterprise web application that demonstrates two AI-powered software development capabilities: (1) modernization of legacy applications and (2) creation of new applications from business requirements. All AI behavior, backend calls, and cloud pricing are simulated by mock services running in the browser.

The initial screen lets the user choose between Scenario A (Quantum App Modernization) and Scenario B (Quantum Solution Development). Each scenario has three screens:

-Quantum App Modernization: Modernization-0 (legacy application selection), Modernization-1 (simulated AI assessment), Modernization-2 (assessment report placeholder).
- Quantum Solution Development: New App-0 (template selection or custom requirements), New App-1 (simulated AI generation), New App-2 (generated application and proposed AWS architecture).

This document covers requirements only. No code, design, or task plan is produced in this phase. The following deliverables requested by the user are deferred to later phases, each to be reviewed and approved separately: proposed technical architecture, component and service responsibilities, TypeScript data structures, navigation and state management strategy, detailed testing strategy, and the implementation task plan with dependencies. Their scope is captured here as requirements (see Requirements 19 to 22 and the Deferred Deliverables Traceability section) so nothing is lost.

The Studio supports three interface languages (Spanish, English, and Brazilian Portuguese) and three theme preferences (Light, Dark, and System). Spanish is the canonical, default, and fallback language. System is the default theme preference. Only these two user preferences may be stored in the browser. See Requirements 23 to 29.

Convention for quoted UI text: where a requirement quotes literal UI text in English (for example "Completed" or "Generated Application"), the quote identifies the meaning of the text. Each supported locale provides its own equivalent, except for technical identifiers, technology IDs, AWS service names, product names, route paths, and internal contract codes, which are never translated (Requirement 24).

## Glossary

- **Studio**: The Quantum Studio frontend-only web application.
- **Scenario_Selector**: The initial screen where the user chooses Scenario A or Scenario B.
- **Modernization_Workflow**: The three-screen workflow Modernization-0, Modernization-1, Modernization-2.
- **New_App_Workflow**: The three-screen workflow New App-0, New App-1, New App-2.
- **Legacy_Catalog**: The searchable and filterable list of legacy applications shown in Modernization-0.
- **Legacy_Application**: A mock record describing a legacy application (name, description, technology, version, age, complexity, business criticality).
- **Assessment_Simulator**: The mock service and UI that simulate the 8-step AI assessment.
- **Assessment_Report_Page**: The Modernization-2 screen with placeholder report content.
- **Template**: A predefined application type (CRM, Inventory Management, Employee Management, Expense Management, Sales Dashboard, Document Management, Project Management, Customer Service Portal).
- **Custom_Requirements_Form**: The form in New App-0 used to define a custom application.
- **Generation_Simulator**: The mock service and UI that simulate the 10-step application generation.
- **Mock_HTML_Generator**: The component that builds the self-contained mock HTML application document.
- **Generated_Application**: The self-contained HTML document produced by the Mock_HTML_Generator.
- **Architecture_Generator**: The mock service that produces a proposed AWS architecture for the generated application.
- **Architecture_Diagram**: The visual diagram of AWS services and their relationships.
- **Cost_Estimator**: The mock service that produces illustrative monthly cost estimates per region.
- **Cost_Comparison_Table**: The table comparing monthly cost estimates between the two regions.
- **Mock_Service**: A service module that simulates an asynchronous backend call and is accessed through a TypeScript interface.
- **Service_Interface**: A TypeScript interface that defines the contract of a Mock_Service so a real API implementation can replace it without UI changes.
- **Workflow_State**: The in-memory state holding the current scenario, selections, progress, results, and errors.
- **Step**: One named stage of a simulated process, with status pending, in-progress, completed, or failed.
- **Activity_Message**: A contextual text message describing what the simulated AI is doing during a Step.
- **Sao_Paulo_Region**: AWS region sa-east-1, shown as "São Paulo (sa-east-1)", a regional alternative for Chile.
- **N_Virginia_Region**: AWS region us-east-1, shown as "US East N. Virginia (us-east-1)".
- **Mobile_Viewport**: A viewport width below 768 px.
- **Desktop_Viewport**: A viewport width of 1024 px or more.
- **Tablet_Viewport**: A viewport width from 768 px to 1023 px.
- **Locale**: One of the three supported interface languages, identified by the BCP 47 tags `es` (Spanish), `en` (English), and `pt-BR` (Brazilian Portuguese).
- **Default_Locale**: The Locale `es`. It is also the fallback Locale.
- **Active_Locale**: The Locale currently selected for the Studio interface.
- **Language_Selector**: The control that lets the user choose the Active_Locale.
- **Message_Catalog**: The set of translated message texts for one Locale, keyed by stable message keys.
- **Message_Descriptor**: A serializable structure containing a stable message key and optional raw parameters (identifiers, numbers, ISO 8601 date-time strings, or plain values), used by services and domain logic instead of resolved text.
- **Message_Resolver**: The presentation-layer function that turns a Message_Descriptor or a stable error code into display text for the Active_Locale.
- **Theme_Preference**: One of `light`, `dark`, or `system`, selected by the user.
- **Default_Theme_Preference**: The Theme_Preference `system`.
- **Resolved_Theme**: The theme actually applied, either Light or Dark. For `light` and `dark` it equals the preference. For `system` it follows the operating system `prefers-color-scheme` setting.
- **Theme_Selector**: The control that lets the user choose the Theme_Preference.
- **User_Preferences**: The two values Theme_Preference and Active_Locale. They are the only data the Studio may store in browser storage.
- **Generation_Locale**: The Locale captured in the Workflow_State at the moment the generation of the Generated_Application starts.

## Requirements

### Requirement 1: Technology and Architecture Constraints

**User Story:** As a developer, I want the Studio built on a defined frontend stack with no backend, so that it runs entirely in the browser and can later be wired to real APIs.

#### Acceptance Criteria

1. THE Studio SHALL be implemented with React, TypeScript, and Vite.
2. THE Studio SHALL use Tailwind CSS for styling.
3. WHERE a suitable shadcn/ui component exists for a UI need, THE Studio SHALL use that shadcn/ui component.
4. THE Studio SHALL use Lucide React for all icons.
5. THE Studio SHALL use React Router for navigation between screens.
6. THE Studio SHALL run entirely in the browser with no backend, database, authentication, or server-side dependency.
7. THE Studio SHALL organize source code into separate layers for UI components, application logic, mock data, and services.
8. THE Studio SHALL define TypeScript interfaces for every major data structure.
9. THE Studio SHALL define a Service_Interface for every Mock_Service.
10. THE Studio SHALL access every Mock_Service from UI components only through its Service_Interface.
11. WHEN a Mock_Service implementation is replaced by an implementation of the same Service_Interface, THE Studio SHALL operate without changes to UI components.
12. THE Studio SHALL compile in TypeScript strict mode without type errors.

### Requirement 2: Scenario Selection (Initial Screen)

**User Story:** As a presenter, I want an initial screen that offers the two scenarios, so that I can start the demonstration I need.

#### Acceptance Criteria

1. THE Scenario_Selector SHALL display two options: "Quantum App Modernization" (Scenario A) and "Quantum Solution Development" (Scenario B). These two titles are product names and SHALL be displayed unchanged in every Locale.
2. THE Scenario_Selector SHALL display for each option a title, a short description, and a Lucide icon.
3. WHEN the user selects Scenario A, THE Studio SHALL navigate to Modernization-0.
4. WHEN the user selects Scenario B, THE Studio SHALL navigate to New App-0.
5. THE Scenario_Selector SHALL be served at the root route "/".
6. THE Scenario_Selector SHALL allow each option to be activated with a pointer, touch, or keyboard.

### Requirement 3: Workflow Navigation and Restart

**User Story:** As a presenter, I want to return to the scenario selection and restart at any point, so that I can repeat the demonstration.

#### Acceptance Criteria

1. THE Studio SHALL provide a control on every screen of both workflows that navigates to the Scenario_Selector.
2. WHEN the user activates the control to return to the Scenario_Selector, THE Studio SHALL reset the Workflow_State of the active workflow to its initial values.
3. WHEN the user returns to the Scenario_Selector while a simulation is running, THE Studio SHALL cancel the running simulation and release its timers.
4. WHEN the user returns to the Scenario_Selector while a simulation is running, THE Studio SHALL ask the user for confirmation before discarding progress.
5. THE Studio SHALL provide a Restart control on Modernization-2 and New App-2 that clears the Workflow_State and navigates to the Scenario_Selector.
6. THE Studio SHALL assign a distinct URL route to each of the six workflow screens.
7. IF the user navigates directly to a route whose required Workflow_State is missing, THEN THE Studio SHALL redirect the user to the previous valid screen of that workflow and display a message explaining the redirect.
8. IF the user navigates to an unknown route, THEN THE Studio SHALL display a not-found screen with a link to the Scenario_Selector.
9. WHEN the user activates the browser back or forward button, THE Studio SHALL render the corresponding screen consistent with the Workflow_State.
10. THE Studio SHALL display a step indicator showing the current screen position (1 of 3, 2 of 3, 3 of 3) within the active workflow.

### Requirement 4: Legacy Application Catalog

**User Story:** As a presenter, I want to browse a catalog of legacy applications, so that I can pick one to modernize.

#### Acceptance Criteria

1. THE Legacy_Catalog SHALL include at least one Legacy_Application for each of these technology stacks: COBOL / IBM z/OS; Java 8 / Spring; Oracle Forms / Oracle Database; Visual Basic 6 / SQL Server; .NET Framework 3.5; PHP 5 / MySQL.
2. THE Legacy_Catalog SHALL display for each Legacy_Application its name, description, technology, version, age, complexity, and business criticality.
3. THE Legacy_Catalog SHALL express age in years.
4. THE Legacy_Catalog SHALL express complexity as one of Low, Medium, High, or Very High.
5. THE Legacy_Catalog SHALL express business criticality as one of Low, Medium, High, or Mission Critical.
6. WHEN the user types text in the search field, THE Legacy_Catalog SHALL display only Legacy_Applications whose name, description, or technology contains the text, ignoring letter case.
7. WHEN the user selects filter values for technology, complexity, or business criticality, THE Legacy_Catalog SHALL display only Legacy_Applications matching all selected filters together with the search text.
8. WHEN the user activates a clear-filters control, THE Legacy_Catalog SHALL remove the search text and all filters and display all Legacy_Applications.
9. THE Legacy_Catalog SHALL display the count of displayed Legacy_Applications.
10. IF no Legacy_Application matches the search text and filters, THEN THE Legacy_Catalog SHALL display an empty state with a control to clear filters.
11. WHILE the catalog data is loading from the Mock_Service, THE Legacy_Catalog SHALL display a loading state.
12. IF the Mock_Service fails to load the catalog, THEN THE Legacy_Catalog SHALL display an error message and a retry control.
13. WHEN the user activates the retry control, THE Legacy_Catalog SHALL request the catalog again.
14. WHEN the user selects a Legacy_Application, THE Studio SHALL mark the application as selected and enable the control that starts the assessment.
15. WHILE no Legacy_Application is selected, THE Studio SHALL disable the control that starts the assessment.
16. WHEN the user activates the control that starts the assessment, THE Studio SHALL store the selected Legacy_Application in the Workflow_State and navigate to Modernization-1.
17. WHEN the user changes the selected Legacy_Application, THE Studio SHALL replace the previous selection with the new one.
18. WHERE a selected Legacy_Application is no longer displayed because of search or filters, THE Legacy_Catalog SHALL retain the selection and indicate that the selected application is hidden by the current filters.

### Requirement 5: Simulated AI Assessment Process

**User Story:** As a presenter, I want to show an AI assessment running step by step, so that the audience sees how the AI analyzes a legacy application.

#### Acceptance Criteria

1. WHEN Modernization-1 is displayed with a selected Legacy_Application, THE Assessment_Simulator SHALL start the assessment automatically.
2. THE Assessment_Simulator SHALL execute these Steps in order: 1. Reading source code; 2. Reading technical documentation; 3. Understanding application architecture; 4. Evaluating technology dependencies; 5. Evaluating modernization rules; 6. Identifying technical debt; 7. Generating modernization recommendations; 8. Generating the assessment report.
3. THE Assessment_Simulator SHALL display each Step with a status of pending, in-progress, completed, or failed.
4. THE Assessment_Simulator SHALL display an overall progress indicator as a percentage from 0 to 100.
5. WHILE a Step is in-progress, THE Assessment_Simulator SHALL display an Activity_Message that references the selected Legacy_Application and the current Step.
6. WHILE a Step is in-progress, THE Assessment_Simulator SHALL change the Activity_Message at least once per Step.
7. WHEN a Step completes, THE Assessment_Simulator SHALL mark the Step completed and start the next Step.
8. THE Assessment_Simulator SHALL start a Step only after the previous Step has completed.
9. WHEN all eight Steps complete, THE Studio SHALL display a completion state and navigate to Modernization-2 automatically within 2 seconds.
10. THE Assessment_Simulator SHALL complete the full simulation within a configurable duration with a default between 20 and 40 seconds.
11. THE Assessment_Simulator SHALL obtain Step progress through the asynchronous Service_Interface of an assessment Mock_Service.
12. IF a Step fails, THEN THE Assessment_Simulator SHALL mark the Step failed, stop the simulation, display an error message, and display retry and back controls.
13. WHEN the user activates the retry control, THE Assessment_Simulator SHALL restart the assessment from the failed Step.
14. IF Modernization-1 is displayed without a selected Legacy_Application, THEN THE Studio SHALL redirect the user to Modernization-0.
15. WHEN the user leaves Modernization-1 before completion, THE Assessment_Simulator SHALL cancel pending timers and discard partial progress.
16. WHERE the user has enabled a reduced-motion preference in the operating system, THE Assessment_Simulator SHALL show progress without animated motion.
17. WHEN the browser page is reloaded on Modernization-1, THE Studio SHALL redirect the user to Modernization-0.
18. THE Assessment_Simulator SHALL expose Step names, Activity_Messages, and error messages as Message_Descriptors or stable error codes, and THE Studio SHALL resolve them in the Active_Locale at display time (Requirement 25).
19. WHEN the Active_Locale changes while the assessment is running, THE Studio SHALL continue the same simulation without restarting it, as specified in Requirement 25 criteria 7 to 9.

### Requirement 6: Assessment Report Placeholder

**User Story:** As a presenter, I want a report page that shows application information and status, so that a real report can be integrated into it later.

#### Acceptance Criteria

1. THE Assessment_Report_Page SHALL display the selected Legacy_Application information: name, description, technology, version, age, complexity, and business criticality.
2. THE Assessment_Report_Page SHALL display an assessment status with the value "Completed".
3. THE Assessment_Report_Page SHALL display report metadata: report identifier, generation timestamp, assessment duration, assessed application name, and assessment engine label identified as simulated.
4. THE Assessment_Report_Page SHALL display a placeholder content area for an existing report to be integrated later.
5. THE Assessment_Report_Page SHALL label the placeholder area clearly as placeholder content so the user does not confuse it with a real report.
6. THE Assessment_Report_Page SHALL isolate the placeholder area in a dedicated component with a typed props contract so a real report component can replace the placeholder without changes to other screens.
7. THE Assessment_Report_Page SHALL NOT generate actual assessment report content.
8. THE Assessment_Report_Page SHALL provide a control to return to the Scenario_Selector.
9. IF Modernization-2 is displayed without a completed assessment result, THEN THE Studio SHALL redirect the user to Modernization-0.
10. THE Assessment_Report_Page SHALL display the generation timestamp in the user's local time with an unambiguous date format, formatted for the Active_Locale as specified in Requirement 26.

### Requirement 7: Application Template Selection

**User Story:** As a presenter, I want to choose a predefined application template, so that I can generate a new application quickly.

#### Acceptance Criteria

1. THE Studio SHALL display these Templates on New App-0: CRM; Inventory Management; Employee Management; Expense Management; Sales Dashboard; Document Management; Project Management; Customer Service Portal.
2. THE Studio SHALL display for each Template a name, a short description, and a Lucide icon.
3. WHEN the user selects a Template, THE Studio SHALL mark the Template as selected and enable the control that starts generation.
4. WHEN the user selects a Template while the custom form is active, THE Studio SHALL deactivate the custom form and retain the custom form values until the Workflow_State is reset.
5. WHILE no Template is selected and the custom form is not valid, THE Studio SHALL disable the control that starts generation.
6. WHEN the user activates the control that starts generation, THE Studio SHALL store the chosen source (Template or custom requirements) in the Workflow_State and navigate to New App-1.
7. THE Studio SHALL allow only one source (a single Template or custom requirements) to be active at a time.
8. THE Studio SHALL allow the user to switch between a Template and custom requirements before starting generation.

### Requirement 8: Custom Application Requirements Form

**User Story:** As a presenter, I want to define a custom application, so that the demonstration can reflect a specific business case.

#### Acceptance Criteria

1. THE Custom_Requirements_Form SHALL include these fields: application name; business description; business domain; main objectives; key features; expected user types.
2. THE Custom_Requirements_Form SHALL treat all six fields as required.
3. THE Custom_Requirements_Form SHALL validate application name length from 3 to 60 characters after trimming leading and trailing whitespace.
4. THE Custom_Requirements_Form SHALL validate business description length from 20 to 500 characters after trimming.
5. THE Custom_Requirements_Form SHALL provide business domain as a selection from a predefined list that includes an "Other" option. Each list entry SHALL have a stable identifier, and its label SHALL be displayed in the Active_Locale.
6. WHERE the user selects "Other" as business domain, THE Custom_Requirements_Form SHALL require a free-text domain of 3 to 50 characters.
7. THE Custom_Requirements_Form SHALL accept main objectives as a list of 1 to 5 non-empty items, each 5 to 120 characters.
8. THE Custom_Requirements_Form SHALL accept key features as a list of 1 to 10 non-empty items, each 3 to 80 characters.
9. THE Custom_Requirements_Form SHALL accept expected user types as a list of 1 to 6 non-empty items, each 3 to 40 characters.
10. THE Custom_Requirements_Form SHALL allow the user to add and remove list items for objectives, features, and user types.
11. WHEN a field loses focus, THE Custom_Requirements_Form SHALL validate that field and display an inline error message adjacent to the field if the value is invalid.
12. WHEN the user attempts to submit the form with invalid fields, THE Custom_Requirements_Form SHALL display all validation errors and move keyboard focus to the first invalid field.
13. WHEN all fields are valid, THE Custom_Requirements_Form SHALL enable submission.
14. WHEN the form is submitted successfully, THE Studio SHALL store the trimmed requirements in the Workflow_State and navigate to New App-1.
15. THE Custom_Requirements_Form SHALL display a character counter for fields that have a maximum length.
16. THE Custom_Requirements_Form SHALL preserve entered values when the user switches between the form and the Template list within the same session.
17. THE Custom_Requirements_Form SHALL associate each error message with its field using accessible labels and ARIA attributes.
18. THE Custom_Requirements_Form SHALL treat whitespace-only values as empty.
19. THE Custom_Requirements_Form SHALL reject duplicate items (case-insensitive) within a single list.
20. THE Custom_Requirements_Form SHALL render user-entered text as plain text and escape it wherever it is displayed or embedded in generated output.
21. THE Custom_Requirements_Form SHALL produce validation errors as stable error codes with raw parameters (for example the minimum and maximum length), and THE Message_Resolver SHALL display them in the Active_Locale.
22. WHEN the Active_Locale changes while validation errors are displayed, THE Custom_Requirements_Form SHALL display the same errors in the new Active_Locale and SHALL retain all entered values, list items, validation state, and keyboard focus.
23. THE Custom_Requirements_Form SHALL NOT translate or alter user-entered text when the Active_Locale changes.

### Requirement 9: Simulated Application Generation Process

**User Story:** As a presenter, I want to show the AI generating an application step by step, so that the audience sees how an application is created from requirements.

#### Acceptance Criteria

1. WHEN New App-1 is displayed with a chosen source, THE Generation_Simulator SHALL start the generation automatically.
2. THE Generation_Simulator SHALL execute these Steps in order: 1. Analyzing business requirements; 2. Defining application architecture; 3. Designing data structures and relationships; 4. Generating synthetic data; 5. Creating application screens; 6. Implementing business logic; 7. Refining UI/UX; 8. Validating application functionality; 9. Generating the final application; 10. Preparing the proposed cloud architecture.
3. THE Generation_Simulator SHALL display each Step with a status of pending, in-progress, completed, or failed.
4. THE Generation_Simulator SHALL display an animated overall progress indicator as a percentage from 0 to 100.
5. WHILE a Step is in-progress, THE Generation_Simulator SHALL display an Activity_Message that references the chosen Template name or custom application name and the current Step.
6. WHILE a Step is in-progress, THE Generation_Simulator SHALL change the Activity_Message at least once per Step.
7. WHEN a Step completes, THE Generation_Simulator SHALL mark the Step completed and start the next Step.
8. THE Generation_Simulator SHALL start a Step only after the previous Step has completed.
9. THE Generation_Simulator SHALL obtain Step progress through the asynchronous Service_Interface of a generation Mock_Service.
10. WHEN all ten Steps complete, THE Studio SHALL display a completion state and navigate to New App-2 automatically within 2 seconds.
11. THE Generation_Simulator SHALL complete the full simulation within a configurable duration with a default between 25 and 50 seconds.
12. IF a Step fails, THEN THE Generation_Simulator SHALL mark the Step failed, stop the simulation, display an error message, and display retry and back controls.
13. WHEN the user activates the retry control, THE Generation_Simulator SHALL restart the generation from the failed Step.
14. IF New App-1 is displayed without a chosen source, THEN THE Studio SHALL redirect the user to New App-0.
15. WHEN the user leaves New App-1 before completion, THE Generation_Simulator SHALL cancel pending timers and discard partial progress.
16. WHERE the user has enabled a reduced-motion preference in the operating system, THE Generation_Simulator SHALL show progress without animated motion.
17. WHEN the browser page is reloaded on New App-1, THE Studio SHALL redirect the user to New App-0.
18. THE Generation_Simulator SHALL expose Step names, Activity_Messages, and error messages as Message_Descriptors or stable error codes, and THE Studio SHALL resolve them in the Active_Locale at display time (Requirement 25).
19. WHEN the Active_Locale changes while the generation is running, THE Studio SHALL continue the same simulation without restarting it, as specified in Requirement 25 criteria 7 to 9, and SHALL keep the Generation_Locale unchanged (Requirement 27 criterion 2).
20. WHEN the generation starts, THE Studio SHALL store the Active_Locale at that moment as the Generation_Locale in the Workflow_State.

### Requirement 10: Generated Application Section (New App-2)

**User Story:** As a presenter, I want to open a generated mock application in a new tab, so that I can show a realistic result of the AI generation.

#### Acceptance Criteria

1. THE Studio SHALL display on New App-2 two sections: "Generated Application" and "Proposed AWS Architecture".
2. THE Generated_Application section SHALL display the application name, the source (Template or custom), a short description, and a control to open the application.
3. THE Mock_HTML_Generator SHALL produce a Generated_Application based on the selected Template or the custom requirements.
4. THE Generated_Application SHALL be a single self-contained HTML document with embedded CSS, embedded JavaScript, and embedded mock data.
5. THE Generated_Application SHALL load no external resources such as remote scripts, stylesheets, fonts, images, or network calls.
6. THE Generated_Application SHALL be responsive across Mobile_Viewport, Tablet_Viewport, and Desktop_Viewport.
7. THE Generated_Application SHALL contain at least three distinct screens or views with realistic content relevant to the selected business scenario.
8. THE Generated_Application SHALL provide working interactions relevant to the scenario, including navigation between views, and at least one of search, filter, sort, or form submission acting on the embedded mock data.
9. WHERE the source is a custom application, THE Generated_Application SHALL use the application name, business domain, key features, and expected user types in its content and navigation.
10. WHEN the user activates the control to open the application, THE Studio SHALL create a Blob with MIME type "text/html" and open its Blob URL in a new browser tab.
11. THE Studio SHALL open the new tab with the rel attributes "noopener" and "noreferrer" semantics so the new tab has no access to the Studio window.
12. WHEN the new tab has been opened or the section is unmounted, THE Studio SHALL revoke the Blob URL after a delay that allows the new tab to load.
13. IF the browser blocks the new tab, THEN THE Studio SHALL display a message explaining that pop-ups are blocked and provide a download control for the HTML file as an alternative.
14. THE Studio SHALL provide a control to download the Generated_Application as an HTML file.
15. THE Mock_HTML_Generator SHALL produce deterministic output for the same input and the same Generation_Locale.
16. THE Mock_HTML_Generator SHALL produce a valid HTML5 document that includes a doctype, a `lang` attribute equal to the Generation_Locale, a viewport meta tag, a UTF-8 charset declaration, and a title containing the application name.
17. THE Mock_HTML_Generator SHALL escape all user-provided text in the generated document to prevent script injection.
18. THE Generated_Application SHALL display a visible label stating that the application is a mock generated for demonstration with synthetic data.
19. IF generation of the HTML document fails, THEN THE Studio SHALL display an error message and a retry control.
20. WHILE the HTML document is being generated, THE Studio SHALL display a loading state.
21. THE Generated_Application SHALL include a preview of the application inside the Studio, or a screenshot-like summary of its views, WHERE an in-page preview is enabled.
22. THE Generated_Application SHALL follow the Generation_Locale and SHALL keep its own light visual design independent of the Studio theme, as specified in Requirement 27.

### Requirement 11: Proposed AWS Architecture Section

**User Story:** As a presenter, I want a proposed AWS architecture related to the generated application, so that I can show how it would run in the cloud.

#### Acceptance Criteria

1. THE Architecture_Generator SHALL produce a proposed architecture based on the selected Template or custom requirements.
2. THE Architecture_Generator SHALL select services from this set: Amazon CloudFront, Amazon S3, AWS Amplify, Amazon API Gateway, AWS Lambda, Amazon DynamoDB, Amazon RDS, Amazon Cognito, Amazon Bedrock.
3. THE Architecture_Generator SHALL include in every architecture at least a content delivery and hosting layer, a compute or API layer, and a data layer.
4. WHERE the application requires user sign-in or role-based access, THE Architecture_Generator SHALL include Amazon Cognito.
5. WHERE the application includes AI-assisted features, THE Architecture_Generator SHALL include Amazon Bedrock.
6. THE Architecture_Generator SHALL choose Amazon RDS for relational data scenarios and Amazon DynamoDB for key-value or document data scenarios, according to a documented mapping from Template or domain.
7. THE Architecture_Generator SHALL produce a deterministic architecture for the same input, independent of the Active_Locale.
8. THE Architecture_Diagram SHALL be a visual diagram showing each selected service as a node with its name and a Lucide or AWS-style icon.
9. THE Architecture_Diagram SHALL show relationships between components as labeled connections with direction.
10. THE Architecture_Diagram SHALL be distinguishable without relying on color alone.
11. THE Studio SHALL display a list of selected services with the responsibility of each service in the context of the generated application.
12. THE Studio SHALL display the relationships between components in a text form as well as in the diagram.
13. THE Architecture_Diagram SHALL adapt to Mobile_Viewport by stacking vertically or by allowing pan or scroll without clipping content.
14. THE Architecture_Diagram SHALL provide a text alternative describing the architecture for assistive technologies.
15. THE Architecture_Diagram SHALL be rendered without external network resources.
16. THE Studio SHALL label the architecture as a proposal generated by a simulation, not a validated design.
17. THE Studio SHALL render the architecture for each of the eight Templates and for custom requirements without error.
18. THE Architecture_Generator SHALL return service responsibilities, connection labels, the text alternative, and the architecture explanations as Message_Descriptors, and THE Studio SHALL resolve them in the Active_Locale (Requirement 25). AWS service names SHALL remain unchanged in every Locale.

### Requirement 12: Regional Cost Comparison

**User Story:** As a presenter, I want a monthly cost comparison between regions, so that I can discuss a regional alternative for Chile.

#### Acceptance Criteria

1. THE Cost_Estimator SHALL produce a monthly cost estimate in USD for each selected service in the Sao_Paulo_Region and in the N_Virginia_Region.
2. THE Cost_Comparison_Table SHALL display for each selected service the monthly cost in each region, and a difference between regions.
3. THE Cost_Comparison_Table SHALL display the total estimated monthly cost per region.
4. THE Studio SHALL highlight the region with the lower total estimated monthly cost as the more economical alternative, using a text label in addition to any color.
5. IF the two regional totals are equal, THEN THE Studio SHALL display that both regions have equal estimated cost and highlight neither.
6. THE Studio SHALL label the first region with the unchanged text "São Paulo (sa-east-1)" followed by " — " and the localized phrase for "regional alternative for Chile": "regional alternative for Chile" in `en`, "alternativa regional para Chile" in `es`, and "alternativa regional para o Chile" in `pt-BR`.
7. THE Studio SHALL label the second region exactly as "US East N. Virginia (us-east-1)" in every Locale, because it is an AWS region name.
8. THE Studio SHALL NOT label sa-east-1 or any other region as a Chile region.
9. THE Studio SHALL display a visible statement that AWS does not have a region in Chile and that São Paulo (sa-east-1) is shown as a regional alternative for Chile.
10. THE Studio SHALL display a visible statement that all prices are illustrative mock estimates in USD and are not official AWS pricing.
11. THE Studio SHALL display the currency code USD with every monetary value or in the header of its column.
12. THE Studio SHALL format monetary values with two decimal places and thousands separators, using the decimal and thousands separators of the Active_Locale (Requirement 26). THE Cost_Estimator SHALL return raw numeric values and SHALL NOT return formatted text.
13. THE Cost_Estimator SHALL produce a deterministic estimate for the same input.
14. THE Cost_Estimator SHALL derive the total of each region as the sum of the per-service estimates for that region, so totals are consistent with the table rows.
15. THE Cost_Estimator SHALL vary the estimates according to the selected services and an assumed usage profile that is displayed to the user.
16. THE Cost_Comparison_Table SHALL adapt to Mobile_Viewport using a card layout or a horizontally scrollable table that keeps the service name visible.
17. THE Studio SHALL display the difference between the two totals as an absolute USD amount and as a percentage, both formatted for the Active_Locale (Requirement 26).
18. THE Cost_Estimator SHALL return non-negative values for every service in every region.
19. THE Cost_Estimator SHALL return the usage profile, the assumptions, and the cost comparison descriptions as Message_Descriptors, and THE Studio SHALL resolve them in the Active_Locale (Requirement 25). Estimates SHALL be identical in every Locale.
20. THE Studio SHALL display the statements of criteria 9 and 10 in the Active_Locale, and SHALL keep the currency code USD and the region names and codes unchanged.

### Requirement 13: Visual Design

**User Story:** As a stakeholder, I want a premium enterprise SaaS look, so that the Studio gives a professional impression.

#### Acceptance Criteria

1. WHILE the Resolved_Theme is Light, THE Studio SHALL use white and light-gray page and surface backgrounds.
2. THE Studio SHALL use deep navy and blue as primary colors.
3. THE Studio SHALL use purple or cyan as accent colors for AI-related elements.
4. THE Studio SHALL use rounded cards with subtle shadows.
5. THE Studio SHALL use a consistent spacing scale and typographic scale defined as design tokens. THE Studio SHALL define color tokens for both the Light and the Dark Resolved_Theme.
6. THE Studio SHALL use a consistent icon style from Lucide React.
7. THE Studio SHALL present a consistent application shell with a header showing the product name and a navigation control.
8. THE Studio SHALL meet a text contrast ratio of at least 4.5:1 for normal text and 3:1 for large text and UI components, in both the Light and the Dark Resolved_Theme.
9. THE Studio SHALL display consistent loading, error, empty, and success states across screens, in both Resolved_Themes.
10. WHILE the Resolved_Theme is Dark, THE Studio SHALL use dark navy or dark neutral page and surface backgrounds with light text, and SHALL keep the same visual structure, primary and accent color roles, rounded cards, and iconography as in Light (Requirement 23).

### Requirement 14: Mobile-First Responsive Behavior

**User Story:** As a mobile user, I want layouts designed for my device, so that the Studio is usable on a phone.

#### Acceptance Criteria

1. THE Studio SHALL be designed mobile-first, with base styles for Mobile_Viewport and enhancements for larger viewports.
2. THE Studio SHALL render without horizontal page scrolling at viewport widths from 320 px to 2560 px.
3. THE Studio SHALL adapt navigation for Mobile_Viewport by using a compact header with a menu control, rather than the desktop navigation.
4. THE Legacy_Catalog SHALL display Legacy_Applications as cards on Mobile_Viewport and as a table or multi-column layout on Desktop_Viewport.
5. THE Legacy_Catalog SHALL present filters on Mobile_Viewport in a collapsible panel or a sheet.
6. THE Assessment_Simulator and Generation_Simulator SHALL display the Step list in a vertical layout on Mobile_Viewport with the current Step visible without manual scrolling.
7. THE Cost_Comparison_Table SHALL satisfy Requirement 12 criterion 16 on Mobile_Viewport.
8. THE Architecture_Diagram SHALL satisfy Requirement 11 criterion 13 on Mobile_Viewport.
9. THE Studio SHALL provide touch targets of at least 44 by 44 CSS pixels for interactive controls on Mobile_Viewport.
10. THE Studio SHALL keep primary actions reachable on Mobile_Viewport without requiring horizontal scrolling.
11. THE Studio SHALL support portrait and landscape orientation.
12. THE Studio SHALL support browser zoom up to 200 percent without loss of content or function.
13. THE Studio SHALL satisfy criteria 1 to 12 in every Locale and in both Resolved_Themes, including with the longest translated text of each Locale, and SHALL include the Theme_Selector and the Language_Selector in that scope (Requirements 23 and 24).

### Requirement 15: Mock Services and Asynchronous Behavior

**User Story:** As a developer, I want mock services that behave like real asynchronous APIs, so that the UI can later call real endpoints unchanged.

#### Acceptance Criteria

1. THE Studio SHALL provide Mock_Services for: legacy catalog retrieval; assessment execution; template retrieval; application generation; HTML generation; architecture generation; cost estimation.
2. THE Mock_Services SHALL return results through Promises or an equivalent asynchronous contract.
3. THE Mock_Services SHALL simulate latency with a configurable delay.
4. THE Mock_Services SHALL support a configurable failure mode for demonstration and testing of error states.
5. THE Mock_Services SHALL support cancellation through AbortSignal or an equivalent mechanism.
6. THE Mock_Services SHALL return data conforming to the TypeScript interfaces of the Service_Interface.
7. THE Studio SHALL select the Mock_Service implementations through a single registration point so replacement requires no UI change.
8. THE Mock_Services SHALL store mock data in dedicated data modules separate from service logic.
9. THE Studio SHALL support a seedable or fixed configuration for delays and random behavior so tests are deterministic.
10. THE Mock_Services SHALL return typed error objects with a stable error code and optional raw parameters. THE Mock_Services SHALL NOT return resolved human-readable text in any Locale (Requirement 25).
11. THE Studio SHALL support injecting fake timers in tests so simulations complete without real waiting.
12. THE Mock_Services SHALL NOT depend on the Active_Locale or the Resolved_Theme, with the single exception of the HTML generation Mock_Service, which SHALL receive the Generation_Locale as an explicit input (Requirement 27).

### Requirement 16: State Management

**User Story:** As a developer, I want predictable state management, so that workflows behave consistently.

#### Acceptance Criteria

1. THE Studio SHALL maintain a Workflow_State for each workflow containing selections, Step statuses, progress, results, and errors.
2. THE Studio SHALL share the Workflow_State across the three screens of a workflow without a backend.
3. WHEN the user starts a different workflow from the Scenario_Selector, THE Studio SHALL start with an initial Workflow_State for that workflow.
4. THE Studio SHALL keep the state transitions of each simulation in a pure, testable reducer or equivalent state machine.
5. THE Studio SHALL prevent invalid state transitions, such as completing a Step that is not in-progress.
6. WHEN the Workflow_State changes, THE Studio SHALL update all dependent UI elements consistently.
7. THE Studio SHALL keep the Workflow_State in memory only, with no persistence of any kind to storage that survives a browser session. The only data the Studio may persist in browser storage is the User_Preferences (Theme_Preference and Active_Locale) in `localStorage`, as specified in Requirement 28.
8. WHERE the user opens the application in a second browser tab, THE Studio SHALL maintain an independent Workflow_State in each tab.
9. THE Workflow_State SHALL store Step statuses, Activity_Messages, and errors as Message_Descriptors or stable error codes, and SHALL NOT store resolved display text.
10. WHEN the Theme_Preference or the Active_Locale changes, THE Studio SHALL leave the Workflow_State unchanged, except that the Generation_Locale is stored once at the start of generation and is never modified by a preference change.

### Requirement 17: Error, Loading, and Success States

**User Story:** As a user, I want clear feedback for every asynchronous action, so that I always know what is happening.

#### Acceptance Criteria

1. WHILE an asynchronous Mock_Service call is in progress, THE Studio SHALL display a loading indicator for the affected area.
2. IF an asynchronous Mock_Service call fails, THEN THE Studio SHALL display a human-readable error message, resolved in the Active_Locale from the stable error code, and a retry control.
3. WHEN an asynchronous action completes successfully, THE Studio SHALL display a success state or confirmation.
4. THE Studio SHALL display an error boundary screen with a link to the Scenario_Selector when an unexpected rendering error occurs.
5. THE Studio SHALL announce status changes (progress, errors, completion) to assistive technologies through live regions, in the Active_Locale.
6. WHILE an action is in progress, THE Studio SHALL disable the controls that would trigger the same action again.

### Requirement 18: Accessibility

**User Story:** As a user with accessibility needs, I want the Studio to be usable with keyboard and assistive technology, so that I can use all functions.

#### Acceptance Criteria

1. THE Studio SHALL allow every interactive control to be operated with the keyboard only.
2. THE Studio SHALL display a visible focus indicator on every focusable element.
3. THE Studio SHALL use semantic HTML landmarks and heading hierarchy on every screen.
4. THE Studio SHALL provide accessible names for all icon-only controls.
5. THE Studio SHALL meet WCAG 2.1 Level AA criteria for the Studio screens, in each of the three Locales and in both the Light and the Dark Resolved_Theme.
6. WHEN the route changes, THE Studio SHALL move focus to the main content heading of the new screen.
7. THE Studio SHALL set a distinct document title for each screen, in the Active_Locale (Requirement 24 criterion 15).
8. THE Studio SHALL set the `lang` attribute of the document element to the Active_Locale (Requirement 24 criterion 14), and SHALL provide accessible names, labels, and live-region announcements in the Active_Locale.
9. THE Studio SHALL convey the state of the Theme_Selector and the Language_Selector to assistive technologies and SHALL NOT rely on color alone to indicate the selected option.

### Requirement 19: Non-Functional Requirements

**User Story:** As a stakeholder, I want performance, compatibility, and maintainability targets, so that the Studio is reliable in demonstrations.

#### Acceptance Criteria

1. THE Studio SHALL display the Scenario_Selector within 3 seconds on a simulated Fast 4G connection on first load.
2. THE Studio SHALL respond to user interactions that do not call a Mock_Service within 100 ms.
3. THE Studio SHALL run in the two most recent stable major versions of Chrome, Edge, Firefox, and Safari, and on current iOS Safari and Android Chrome.
4. THE Studio SHALL produce a static build deployable to any static file host without server configuration beyond fallback to index.html for client routes.
5. THE Studio SHALL use code splitting by route.
6. THE Studio SHALL load no third-party resources at runtime, including fonts and analytics, other than assets bundled in the build.
7. THE Studio SHALL contain no secrets, API keys, or credentials in source or build output.
8. THE Studio SHALL pass lint and type-check with zero errors.
9. THE Studio SHALL render all interface text in the Active_Locale. Spanish (`es`) is the canonical, default, and fallback UI language. Product names, AWS service names, technical identifiers, and user-entered text keep their original language (Requirement 24). The only text permitted in another language on a screen is the text listed in this criterion and the native-language names of the options in the Language_Selector.
10. THE Studio SHALL render correctly with long names, long descriptions, and large lists without layout breakage, including the longest translated text in each Locale.
11. THE Studio SHALL bundle all three Message_Catalogs and load them at application start, and SHALL NOT request translation files or theme assets over the network at runtime. Switching Locale or theme SHALL NOT trigger any network request.
12. THE Studio SHALL apply the initial Resolved_Theme before the first visible render, using only code and styles bundled in the build and without external resources.

### Requirement 20: Testing Strategy Scope

**User Story:** As a quality engineer, I want a defined test scope, so that the Studio's behavior is verified.

#### Acceptance Criteria

1. THE Studio SHALL have automated tests for Mock_Service behavior, covering latency, success results, configurable failure, typed errors, and cancellation.
2. THE Studio SHALL have automated tests for navigation, covering all six routes, redirects for missing state, the return to the Scenario_Selector, the restart control, and the not-found route.
3. THE Studio SHALL have automated tests for application selection, covering Legacy_Application selection, selection change, selection retained under filters, and Template selection.
4. THE Studio SHALL have automated tests for catalog search and filters, covering each filter alone, combined filters, search, clear, and the empty state.
5. THE Studio SHALL have automated tests for custom requirement validation, covering every rule in Requirement 8 at, below, and above each boundary.
6. THE Studio SHALL have automated tests for the Modernization_Workflow end to end, from the Scenario_Selector through Modernization-2, using fake timers.
7. THE Studio SHALL have automated tests for the New_App_Workflow end to end, from the Scenario_Selector through New App-2, using fake timers, for a Template and for custom requirements.
8. THE Studio SHALL have automated tests for failure and retry in both simulations.
9. THE Studio SHALL have automated tests for HTML generation, covering document validity, self-containment, determinism per input and Generation_Locale, escaping of user text, and content differences across the eight Templates and custom requirements, in each of the three Locales.
10. THE Studio SHALL have automated tests for architecture generation, covering required layers, conditional services, determinism, and coverage of all eight Templates and custom requirements.
11. THE Studio SHALL have automated tests for cost estimation, covering totals equal to the sum of rows, non-negative values, determinism, independence from the Active_Locale, the more economical region selection, the equal-total case, and number formatting in each of the three Locales.
12. THE Studio SHALL have automated tests asserting that no region is labeled as Chile and that the disclaimers of Requirement 12 criteria 9 and 10 are displayed, in each of the three Locales.
13. THE Studio SHALL have automated tests for responsive behavior at Mobile_Viewport, Tablet_Viewport, and Desktop_Viewport, covering navigation, catalog layout, progress layout, architecture diagram, and cost table.
14. THE Studio SHALL have automated tests for opening the Generated_Application through a Blob URL, covering Blob creation with MIME type "text/html", new-tab opening, blocked pop-up fallback, and Blob URL revocation.
15. THE Studio SHALL have accessibility checks run automatically on each screen, in both the Light and the Dark Resolved_Theme, and in each of the three Locales where the check depends on text content (names, labels, `lang`).
16. THE Studio SHALL have property-based tests for the round-trip, invariant, determinism, and idempotence properties of filtering, cost totals, HTML escaping, Workflow_State reducers, Message_Catalog key parity, and locale formatting.
17. THE Studio SHALL have automated tests for theme management covering the acceptance criteria of Requirement 23: the three preferences, the System default, the System resolution from `prefers-color-scheme` including a change while open, immediate switching, persistence across reload, invalid or unavailable storage, the initial theme applied before the first render, the contrast of design token pairs in both themes, and the responsive behavior of the Theme_Selector.
18. THE Studio SHALL have automated tests for language management covering the acceptance criteria of Requirement 24: the three Locales, the Spanish default and fallback, Message_Catalog completeness, immediate switching, persistence across reload, invalid or unavailable storage, `html lang`, document title, the language-change announcement, preserved identifiers, untouched user-entered text, and the responsive behavior of the Language_Selector and of the screens at 320 px with the longest translated text.
19. THE Studio SHALL have an automated Message_Catalog completeness test that fails when any key exists in one Message_Catalog and not in the other two, when any message is empty, or when the parameter placeholders of a message differ between Locales.
20. THE Studio SHALL have automated contract tests for the service and domain layers asserting that user-facing fields contain only Message_Descriptors, message keys, or stable error codes, that every referenced key exists in all three Message_Catalogs, and that results are identical regardless of the Active_Locale (Requirement 25).
21. THE Studio SHALL have automated tests for language switching during an active assessment and an active generation, using fake timers, asserting that progress, Step statuses, and timers continue without restart and that Activity_Messages and error messages appear in the new Locale (Requirement 25 criteria 7 to 9).
22. THE Studio SHALL have automated tests for locale-specific formatting of dates, numbers, percentages, currency values, and plurals in each Locale (Requirement 26).
23. THE Studio SHALL have automated tests for generated HTML localization covering `lang`, localized content, consistent Locale throughout the document, preserved user-entered text, independence from the Studio theme and from `prefers-color-scheme`, and an unchanged artifact after the Active_Locale or theme changes (Requirement 27).
24. THE Studio SHALL have automated tests for persistence boundaries asserting that after a full workflow run, a language change, and a theme change, browser storage contains only the two preference entries and no Workflow_State, and that changing a preference does not reset or cancel an active workflow (Requirement 28).
25. THE Studio SHALL have automated regression tests asserting that both workflows still pass the end-to-end tests of criteria 6 and 7 in each Locale and in both Resolved_Themes (Requirement 29).

### Requirement 21: Specification Deliverables Scope

**User Story:** As a product owner, I want the full set of specification deliverables produced phase by phase, so that I can review and approve each before implementation.

#### Acceptance Criteria

1. THE specification SHALL include in this requirements phase: user stories, acceptance criteria, functional and non-functional requirements, edge cases and validation rules, and the identification of ambiguities, missing requirements, and technical risks.
2. THE specification SHALL include in the design phase: the proposed technical architecture, component and service responsibilities, data structures and TypeScript interfaces, the navigation and state management strategy, and the testing strategy.
3. THE specification SHALL include in the tasks phase: an implementation task plan with dependencies.
4. THE specification SHALL be reviewed and approved by the user at the end of each phase before the next phase starts.
5. THE specification SHALL NOT include application code in any phase before implementation approval.

### Requirement 22: Data Structure Coverage

**User Story:** As a developer, I want every major data structure typed, so that services and UI share a stable contract.

#### Acceptance Criteria

1. THE Studio SHALL define TypeScript interfaces for at least: LegacyApplication; CatalogFilters; AssessmentStep; AssessmentProgress; AssessmentResult; ReportMetadata; ApplicationTemplate; CustomRequirements; GenerationStep; GenerationProgress; GeneratedApplication; ArchitectureService; ArchitectureConnection; ArchitectureDefinition; RegionCostEstimate; CostComparison; ServiceError; WorkflowState.
2. THE Studio SHALL define the TypeScript interfaces for each Service_Interface including method signatures, input types, output types, and error types.
3. THE Studio SHALL use string-literal union types for enumerated values such as complexity, criticality, and Step status. These values are stable identifiers that SHALL NOT be translated. Their display labels SHALL be resolved from the Message_Catalog of the Active_Locale.
4. THE Studio SHALL define the final field-level shape of each interface in the design phase.
5. THE Studio SHALL define TypeScript types for at least: Locale; ThemePreference; ResolvedTheme; UserPreferences; MessageDescriptor; and a ServiceError that carries a stable code and optional raw parameters instead of resolved text.

### Requirement 23: Theme Management (Light, Dark, System)

**User Story:** As a user, I want to choose a light, dark, or system-matched theme, so that the Studio is comfortable to read in my environment.

#### Acceptance Criteria

1. THE Studio SHALL support exactly three Theme_Preferences: `light`, `dark`, and `system`.
2. THE Studio SHALL use `system` as the Theme_Preference WHEN no valid stored preference exists.
3. WHILE the Theme_Preference is `light`, THE Studio SHALL apply the Light Resolved_Theme. WHILE the Theme_Preference is `dark`, THE Studio SHALL apply the Dark Resolved_Theme.
4. WHILE the Theme_Preference is `system`, THE Studio SHALL apply the Dark Resolved_Theme if the operating system `prefers-color-scheme` is `dark`, and the Light Resolved_Theme in every other case.
5. WHILE the Theme_Preference is `system` and the operating system `prefers-color-scheme` setting changes, THE Studio SHALL update the Resolved_Theme without a page reload and without user interaction.
6. THE Studio SHALL provide a Theme_Selector on every screen, including the not-found screen and the error boundary screen, offering the three Theme_Preferences with labels in the Active_Locale.
7. THE Theme_Selector SHALL be operable with the keyboard only, SHALL have an accessible name, SHALL expose the selected option to assistive technologies, and SHALL indicate the selected option by means other than color alone.
8. WHEN the user selects a Theme_Preference, THE Studio SHALL apply the new Resolved_Theme to the whole interface within 100 ms and without a page reload.
9. THE Studio SHALL apply the Resolved_Theme consistently to every Studio screen and component, including the application shell, forms, tables, cards, dialogs, sheets, popovers, toasts, skeletons, loading, empty, success, and error states, the Architecture_Diagram, the Cost_Comparison_Table, and the in-Studio frame around the Generated_Application preview.
10. WHEN the user selects a Theme_Preference, THE Studio SHALL store it in `localStorage` as specified in Requirement 28.
11. WHEN the page is loaded or reloaded, THE Studio SHALL restore the stored Theme_Preference and apply the matching Resolved_Theme.
12. THE Studio SHALL determine and apply the Resolved_Theme before the first visible render, so that no frame is painted in a theme different from the Resolved_Theme. A test that records the document theme indicator before the application mounts SHALL observe the final Resolved_Theme for each combination of stored preference and `prefers-color-scheme`.
13. THE Studio SHALL declare the applied color scheme to the browser so that native controls, form fields, and scrollbars match the Resolved_Theme.
14. THE Studio SHALL meet a contrast ratio of at least 4.5:1 for normal text and 3:1 for large text, UI components, graphical objects, and focus indicators in both Resolved_Themes, in the default, hover, focus, active, selected, and error states of each component.
15. THE Studio SHALL define all colors used by components as design tokens for each Resolved_Theme, and components SHALL NOT use fixed colors that bypass the tokens.
16. THE Studio SHALL NOT convey meaning by color alone in either Resolved_Theme (Requirement 11 criterion 10 and Requirement 12 criterion 4 continue to apply).
17. THE Theme_Selector SHALL be usable from 320 px to 2560 px viewport width without horizontal page scrolling, SHALL NOT overlap other header controls, and SHALL provide touch targets of at least 44 by 44 CSS pixels on Mobile_Viewport. On Mobile_Viewport it MAY be placed inside the compact header menu, and it SHALL remain reachable in at most two interactions.
18. WHERE the user has enabled a reduced-motion preference in the operating system, THE Studio SHALL change theme without animated transitions.
19. WHEN the Resolved_Theme changes, THE Studio SHALL announce the new theme through a polite live region in the Active_Locale and SHALL keep keyboard focus on the Theme_Selector.
20. THE Studio SHALL keep the route, scroll position, form values, filters, selection, and simulation state unchanged when the Theme_Preference or the Resolved_Theme changes (Requirement 28 criterion 6).
21. THE Generated_Application SHALL NOT be affected by the Theme_Preference or the Resolved_Theme (Requirement 27 criterion 7).

### Requirement 24: Multilingual Support (Spanish, English, Brazilian Portuguese)

**User Story:** As a user, I want to use the Studio in Spanish, English, or Brazilian Portuguese, so that I can present and understand it in my language.

#### Acceptance Criteria

1. THE Studio SHALL support exactly three Locales: `es` (Spanish), `en` (English), and `pt-BR` (Brazilian Portuguese).
2. THE Language_Selector SHALL display each option in its own language ("Español", "English", "Português (Brasil)"), and each option SHALL carry the matching `lang` attribute.
3. THE Studio SHALL use `es` as the Default_Locale and as the fallback Locale WHEN no valid stored language preference exists.
4. THE Studio SHALL NOT infer the initial Locale from the browser language or the operating system language.
5. THE Studio SHALL load all three Message_Catalogs when the application starts, and switching Locale SHALL NOT trigger a network request or a lazy load.
6. THE Studio SHALL provide a Language_Selector on every screen, including the not-found screen and the error boundary screen.
7. WHEN the user selects a Locale, THE Studio SHALL display the whole interface in that Locale within 100 ms and without a page reload.
8. WHEN the user selects a Locale, THE Studio SHALL store it in `localStorage` as specified in Requirement 28, and WHEN the page is loaded or reloaded, THE Studio SHALL restore the stored Locale.
9. IF the stored language value is not one of `es`, `en`, or `pt-BR`, or if `localStorage` is unavailable, THEN THE Studio SHALL use `es` and SHALL continue to work without displaying an error.
10. THE Studio SHALL translate all user-facing content in each Locale, including: navigation and screen titles; buttons, labels, placeholders, forms, and validation messages; loading, empty, success, and error states; confirmation dialogs; simulation Step names, progress text, and Activity_Messages; Legacy_Application names, descriptions, and categories; Template names and descriptions; application templates and blueprints; architecture descriptions, service responsibilities, relationship labels, and explanations; cost comparison descriptions, assumptions, and disclaimers; the labels of complexity, criticality, and Step status values; accessibility labels, alternative texts, and screen-reader announcements; and the browser document title.
11. THE Studio SHALL provide, for every message key, a non-empty text in all three Message_Catalogs, with the same parameter placeholders in each Locale. An automated check SHALL fail the build or test run on a missing key, an extra key, an empty text, or a placeholder mismatch.
12. IF a message key is missing from the Active_Locale at runtime, THEN THE Studio SHALL display the `es` text for that key and SHALL NOT display the raw key to the user.
13. THE Studio SHALL NOT translate technical identifiers, technology IDs, AWS service names, product names (including "Quantum Studio", "Quantum App Modernization", and "Quantum Solution Development"), technology and version names of Legacy_Applications (for example "COBOL / IBM z/OS" and "Java 8 / Spring"), currency codes, region names and codes, route paths, or internal contract codes (including error codes and message keys). THE Studio SHALL keep the existing Spanish route paths unchanged in every Locale and SHALL NOT add a Locale prefix or Locale query parameter to routes.
14. THE Studio SHALL set the `lang` attribute of the document element to the Active_Locale (`es`, `en`, or `pt-BR`) at the first render and update it whenever the Locale changes.
15. THE Studio SHALL set the browser document title for each screen in the Active_Locale, and SHALL update it immediately WHEN the Locale changes without a route change.
16. WHEN the Locale changes, THE Studio SHALL announce the change through a polite live region, in the new Locale, with text naming the new language, and SHALL keep keyboard focus on the Language_Selector.
17. THE Studio SHALL NOT translate, transform, or re-validate as a different value any user-entered text, including the Custom_Requirements_Form values and the catalog search text. Text entered by the user SHALL be displayed unchanged in every Locale.
18. WHEN the Locale changes, THE Studio SHALL keep the current route, scroll position, form values, search text, filters, selections, open dialogs, and Workflow_State unchanged. Filters and selections SHALL be held as identifiers so that they stay valid across Locales.
19. THE Language_Selector SHALL be operable with the keyboard only, SHALL have an accessible name in the Active_Locale, SHALL expose the selected option to assistive technologies, SHALL be usable from 320 px to 2560 px viewport width without horizontal page scrolling, and SHALL provide touch targets of at least 44 by 44 CSS pixels on Mobile_Viewport.
20. THE Studio SHALL display every screen in every Locale at 320 px viewport width without clipped text, overlapping elements, or horizontal page scrolling, using the longest translated text of that Locale.
21. THE Studio SHALL select singular and plural forms of count-dependent messages (for example the number of displayed applications and the age in years) according to the plural rules of the Active_Locale.
22. THE Legacy_Catalog search SHALL match the search text against the name, description, and technology as displayed in the Active_Locale, ignoring letter case, and the list ordering SHALL follow the collation rules of the Active_Locale.

### Requirement 25: Locale-Neutral Service and Domain Contracts

**User Story:** As a developer, I want services and domain logic to return message keys and codes instead of Spanish text, so that the presentation layer can display every message in the selected language and real APIs can replace the mocks without UI changes.

#### Acceptance Criteria

1. THE Mock_Services and the domain logic SHALL NOT generate resolved user-facing text in any Locale, including Spanish. Every user-facing message they produce SHALL be a Message_Descriptor, a message key with parameters, or a stable error code with parameters.
2. A Message_Descriptor SHALL contain a stable message key and an optional set of serializable parameters.
3. THE parameters of a Message_Descriptor SHALL be raw values (identifiers, numbers, ISO 8601 date-time strings, or user-entered text) and SHALL NOT be formatted for any Locale.
4. THE data of Legacy_Applications, Templates, blueprints, architecture, and cost assumptions SHALL identify each record by a stable identifier and SHALL expose its translatable text through message keys resolved from the Message_Catalogs, so that no Spanish-only literal remains in services, mocks, or domain logic.
5. THE ServiceError SHALL carry a stable error code and optional raw parameters, and THE Studio SHALL NOT require a human-readable message from a service.
6. THE Assessment_Simulator and the Generation_Simulator SHALL report Step names, Step status, Activity_Messages, and failures as Message_Descriptors or stable error codes, and THE Workflow_State SHALL store them in that form.
7. WHEN the Active_Locale changes during an active assessment or generation, THE Studio SHALL continue the same simulation without restarting it, without invoking the Mock_Service again, without cancelling or recreating its timers, and without changing its progress percentage, its current Step, or its Step statuses.
8. WHEN the Active_Locale changes during an active simulation, THE Studio SHALL display the current Step names, the current Activity_Message, the progress text, and any displayed error message in the new Locale within 100 ms. Retry and back controls SHALL keep working and retry SHALL still restart from the failed Step.
9. WHEN the Active_Locale changes during an active simulation, THE Studio SHALL keep the sequence of Activity_Messages (the next message follows the same sequence position it would have had without the change), SHALL NOT re-announce earlier progress or completion through live regions, SHALL announce subsequent progress changes in the new Locale, and SHALL keep the automatic navigation timing of Requirement 5 criterion 9 and Requirement 9 criterion 10 unchanged.
10. THE domain validation logic (including the rules of Requirement 8) SHALL return error codes with raw parameters, and THE Message_Resolver SHALL resolve them in the presentation layer.
11. THE Mock_Services SHALL return identical results for identical input regardless of the Active_Locale (Requirement 15 criterion 12).
12. THE presentation layer SHALL be the only layer that resolves Message_Descriptors and error codes into text, using the Message_Resolver and the Active_Locale. WHEN a code has no matching key, THE Message_Resolver SHALL display a generic localized error message and SHALL NOT display the raw code as the only message.
13. WHEN a Mock_Service implementation is replaced by a real API implementation that returns the same codes and parameters, THE Studio SHALL display all messages in the Active_Locale without changes to UI components (Requirement 1 criterion 11).
14. WHEN a parameter is user-entered text (for example the application name in an Activity_Message), THE Message_Resolver SHALL insert it as plain text, unchanged and without translation, and the Studio SHALL escape it wherever it is rendered or embedded.

### Requirement 26: Locale-Aware Formatting

**User Story:** As a user, I want dates, numbers, percentages, and currency values shown in my language's conventions, so that I can read them without ambiguity.

#### Acceptance Criteria

1. THE Studio SHALL format every date and time, number, percentage, currency value, and list shown in the interface using the conventions of the Active_Locale, and SHALL re-format them immediately WHEN the Active_Locale changes.
2. THE Studio SHALL format dates and times in the user's local time zone with an unambiguous format that spells out the month or uses a four-digit year with a named month, in each Locale (Requirement 6 criterion 10).
3. THE Studio SHALL use the decimal and thousands separators of the Active_Locale: for `es` and `pt-BR` a comma as decimal separator and a period as thousands separator, and for `en` a period as decimal separator and a comma as thousands separator. THE Studio SHALL always apply the thousands separator for values of 1,000 or more, in every Locale (for example 1.234,56 in `es`, 1.234,56 in `pt-BR`, and 1,234.56 in `en`).
4. THE Studio SHALL display monetary values with exactly two decimal places and with the currency code USD (Requirement 12 criteria 11 and 12).
5. THE Studio SHALL display percentages with the percent format of the Active_Locale and with a consistent number of fraction digits in each place where a percentage is shown, identical across Locales.
6. THE services and the Workflow_State SHALL store dates as ISO 8601 date-time values and numbers as numeric values, and SHALL NOT store formatted text (Requirement 25 criterion 3).
7. THE formatting SHALL NOT change the underlying values: in every Locale, the displayed total of each region SHALL equal the sum of the displayed row values, and the displayed difference SHALL equal the difference of the displayed totals (Edge case 14).
8. THE Mock_HTML_Generator SHALL format dates, numbers, percentages, and currency values inside the Generated_Application using the conventions of the Generation_Locale.

### Requirement 27: Generated Application Localization and Theme Independence

**User Story:** As a presenter, I want the generated application to be in the language I had selected when I started the generation and to keep its own light look, so that the artifact is consistent and does not change after it is generated.

#### Acceptance Criteria

1. WHEN the generation starts, THE Studio SHALL capture the Active_Locale as the Generation_Locale, store it in the Workflow_State, and pass it explicitly to the Mock_HTML_Generator.
2. WHEN the Active_Locale changes after the generation has started, THE Studio SHALL NOT change the Generation_Locale. This includes a change made while the generation is running, a change made on New App-2, and a retry of a failed Step.
3. THE Generated_Application SHALL display all labels, navigation, buttons, headings, placeholders, messages, empty states, validation messages, table headers, mock data text, the mock-application label of Requirement 10 criterion 18, and accessible names in the Generation_Locale.
4. THE Generated_Application SHALL set the document `lang` attribute to the Generation_Locale and SHALL declare UTF-8 encoding.
5. THE Generated_Application SHALL contain no text in a Locale other than the Generation_Locale, except for user-entered text, AWS service names, product names, and technical identifiers. THE Mock_HTML_Generator SHALL NOT translate user-entered text. WHERE the business domain was selected from the predefined list, its label SHALL be displayed in the Generation_Locale.
6. THE Generated_Application SHALL format dates, numbers, percentages, and currency values according to the Generation_Locale (Requirement 26 criterion 8), and SHALL remain self-contained, with all localized text embedded and with no network call (Requirement 10 criteria 4 and 5).
7. THE Generated_Application SHALL use its own light visual design, SHALL NOT read the Studio Theme_Preference or Resolved_Theme, SHALL NOT react to the operating system `prefers-color-scheme` setting, and SHALL declare a light color scheme. This SHALL hold when it is opened in a new tab, when it is downloaded and opened as a file, and when it is shown in an in-Studio preview, in both Studio themes.
8. WHEN the Active_Locale or the Theme_Preference changes after the generation, THE Studio SHALL NOT regenerate, modify, or replace the Generated_Application. THE content that is opened in a new tab, downloaded, or previewed SHALL be identical to the content generated at the generation start.
9. THE Studio SHALL display on New App-2 the language of the Generated_Application (the Generation_Locale in its native name) in the Active_Locale, so that a difference between the Studio language and the artifact language is visible to the user.
10. THE Mock_HTML_Generator SHALL produce deterministic output for the same input and the same Generation_Locale, and the outputs for the same input in different Generation_Locales SHALL differ in their localized content.
11. WHEN the user restarts the workflow, THE Studio SHALL clear the Generation_Locale together with the rest of the Workflow_State, and the next generation SHALL capture the Active_Locale at its own start.
12. THE Mock_HTML_Generator SHALL escape user-entered text in every Locale (Requirement 10 criterion 17).

### Requirement 28: Persistence Boundaries for User Preferences

**User Story:** As a stakeholder, I want only the user's language and theme choices to be remembered, so that the Studio keeps its no-persistence design for everything else.

#### Acceptance Criteria

1. THE Studio SHALL use `localStorage` exclusively to store the User_Preferences: the Theme_Preference and the Active_Locale. THE Studio SHALL NOT store any other data in `localStorage`.
2. THE Studio SHALL NOT use `sessionStorage`, IndexedDB, cookies, the Cache Storage API, or any other browser storage mechanism to store any data.
3. THE Studio SHALL keep the Workflow_State, selections, custom form values, search text, filters, simulation progress and results, generated documents, the Generation_Locale, and errors in memory only (Requirement 16 criterion 7).
4. THE Studio SHALL store only the allowed enumerated values (`light`, `dark`, `system` for theme, and `es`, `en`, `pt-BR` for locale), SHALL store no personal or business data, and SHALL validate each value when reading it. THE Studio SHALL ignore an invalid value and use the default.
5. IF `localStorage` is unavailable, blocked, full, or throws an error, THEN THE Studio SHALL keep the preference selected by the user in memory for the current page session, SHALL apply the defaults at the next load, and SHALL NOT crash or block the user with an error.
6. WHEN the user changes the Theme_Preference or the Active_Locale during an active workflow or simulation, THE Studio SHALL NOT reset, cancel, restart, or lose the Workflow_State, the running simulation and its timers, form values, filters, selection, route, or generated results, and SHALL NOT display the confirmation of Requirement 3 criterion 4.
7. WHEN the page is reloaded, THE Studio SHALL restore the User_Preferences and SHALL still apply the reload behavior of Requirement 5 criterion 17 and Requirement 9 criterion 17 to the Workflow_State.
8. WHEN the user returns to the Scenario_Selector or restarts a workflow, THE Studio SHALL reset the Workflow_State and SHALL keep the User_Preferences.
9. THE Studio SHALL NOT synchronize the Workflow_State between tabs (Requirement 16 criterion 8). THE Studio is not required to apply a preference changed in another tab to a tab that is already open. Any such synchronization, if added, SHALL NOT reset or cancel a workflow.
10. THE Studio SHALL NOT use any backend, database, authentication, or server-side service to store or retrieve the User_Preferences (Requirement 1 criterion 6).

### Requirement 29: Backward Compatibility and Regression

**User Story:** As a product owner, I want the existing workflows to keep working exactly as approved after dark mode and multilingual support are added, so that the demonstration remains reliable.

#### Acceptance Criteria

1. THE Modernization_Workflow SHALL continue to meet Requirements 2 to 6 in every Locale and in both Resolved_Themes.
2. THE New_App_Workflow SHALL continue to meet Requirements 7 to 12 in every Locale and in both Resolved_Themes, as modified by Requirements 23 to 28.
3. THE Studio SHALL continue to meet Requirements 1, 3, 13 to 19 with the modifications stated in those requirements, in every Locale and in both Resolved_Themes.
4. THE Mock_Services SHALL keep their asynchronous Promise contracts, latency, configurable failure mode, cancellation, and determinism (Requirement 15), with user-facing text replaced by Message_Descriptors and stable error codes.
5. THE Studio SHALL keep all existing technical identifiers, technology IDs, enumerated values, and route paths unchanged.
6. THE Studio SHALL keep the existing responsive requirements (Requirement 14) and accessibility requirements (Requirement 18) in force for every new control and for every translated text.
7. THE existing automated tests that depend on literal Spanish text, Spanish-only service messages, or the absence of browser storage SHALL be updated to the new contracts, and no existing behavioral assertion SHALL be removed unless it conflicts with Requirements 23 to 28.
8. THE Studio SHALL pass type-check, lint, the automated tests of Requirement 20, and the production build with zero errors after the change (Requirement 1 criterion 12 and Requirement 19 criterion 8 continue to apply).

## Edge Cases and Validation Rules

1. Catalog search text consisting only of whitespace is treated as empty and shows all Legacy_Applications.
2. Catalog search text containing regular-expression metacharacters is matched as literal text.
3. A selected Legacy_Application hidden by filters stays selected and is indicated as hidden (Requirement 4 criterion 18).
4. Rapid repeated activation of the start controls starts only one simulation (Requirement 17 criterion 6).
5. Double-activation of the open-application control opens one tab and creates one Blob URL.
6. Custom form values containing HTML, script tags, quotes, or ampersands are escaped in the Studio and in the Generated_Application.
7. Custom form values at the minimum and maximum lengths are accepted. Values one character beyond either bound are rejected.
8. Very long application names do not break layout on Mobile_Viewport and are truncated or wrapped with the full text available.
9. Navigating back from a completed simulation screen to a simulation screen does not re-run a completed simulation without a user action.
10. Switching between Template and custom source after a simulation completed and returning to New App-0 clears the previous generated result.
11. Reloading any workflow screen other than the Scenario_Selector and New App-0 or Modernization-0 redirects to the first screen of that workflow.
12. A failure injected in the final Step of a simulation allows retry from that Step without repeating completed Steps.
13. Equal regional totals produce no highlighted region (Requirement 12 criterion 5).
14. Cost values are rounded once at presentation, and totals are computed from unrounded or consistently rounded row values so displayed totals equal the sum of displayed rows, in every Locale.
15. A stored theme or language value that is missing, unknown, or of the wrong type is ignored and the default (`system` or `es`) is used (Requirement 28 criterion 4).
16. A browser with `localStorage` disabled still allows switching language and theme during the page session. The choice is lost at reload (Requirement 28 criterion 5).
17. Switching language while an assessment step has just failed keeps the failure state, shows the error in the new Locale, and retry restarts from the failed Step.
18. Switching language on New App-1 and then opening the Generated_Application on New App-2 opens an artifact in the Generation_Locale captured at generation start, not in the Active_Locale (Requirement 27 criteria 1 and 2).
19. A custom application name written in Spanish, viewed in the `en` Studio, stays in Spanish in the Studio and in the Generated_Application (Requirement 24 criterion 17).
20. The stored operating system theme changes while the Theme_Preference is `light` or `dark`. The Resolved_Theme does not change.
21. Rapid repeated switching of language or theme leaves the interface in the last selected state and does not start, duplicate, or cancel a simulation.
22. Message parameters containing HTML, quotes, or ampersands (for example an application name in an Activity_Message) are inserted as plain text and escaped in every Locale.
23. A Locale with longer text than Spanish (for example `pt-BR` or `en` labels on buttons and table headers) wraps or truncates with the full text available, without clipping at 320 px.

## Ambiguities, Missing Requirements, and Technical Risks

### Ambiguities

| ID | Ambiguity | Working assumption in this document | Decision needed |
|----|-----------|-------------------------------------|-----------------|
| A1 | "Modernization-1: automatic navigation when completed" gives no delay. | Navigate within 2 seconds after the completion state appears (Req 5.9, 9.10). | Confirm delay. |
| A2 | Simulation durations are not specified. | Configurable, defaults 20 to 40 s (assessment) and 25 to 50 s (generation). | Confirm durations for live demos. |
| A3 | "Age" of a legacy application is not defined (years since first release, or since last major change). | Age in years since first production release. | Confirm definition. |
| A4 | Scale of "complexity" and "business criticality" is not defined. | Four-level scales (Req 4.4, 4.5). | Confirm scales and labels. |
| A5 | "shadcn/ui where appropriate" does not define which components. | Used for buttons, cards, inputs, selects, dialogs, sheets, tabs, tables, badges, progress, toasts when a matching component exists. | Confirm. |
| A6 | "Mock HTML application ... realistic screens" gives no minimum screen count or depth. | At least three views with at least one data-driven interaction (Req 10.7, 10.8). | Confirm minimum depth per Template. |
| A7 | "Visual architecture diagram" does not state the rendering technology (SVG, HTML/CSS, library). | No external network resources; library choice deferred to design. | Choose approach in design. |
| A8 | "Assessment status" on Modernization-2 has no defined values. | Always "Completed" after a successful simulation. | Confirm whether other statuses (for example Partial) must be shown. |
| A9 | "Report metadata" fields are not listed. | Identifier, timestamp, duration, application name, engine label (Req 6.3). | Confirm fields, including the format of the existing report. |
| A10 | "Dynamic mock architecture and cost estimates" does not define which inputs drive the variation. | Template or custom requirements plus an assumed usage profile (Req 12.15). | Confirm drivers, and whether the user can edit the usage profile. |
| A11 | Whether the custom form and Template selection are alternatives on one screen or separate tabs. | One screen with a switch between the two, only one active (Req 7.7). | Confirm layout. |
| A12 | UI language. Resolved: Spanish is the canonical, default, and fallback language, and English and Brazilian Portuguese are also supported. | Requirements 23 to 29. | None (approved). |
| A13 | "Restart the experience" may mean restart the same scenario or return to the start. | Return to the Scenario_Selector with reset state (Req 3.2, 3.5). | Confirm. A "run again with same selection" option may also be wanted. |
| A14 | The exact required text of the Chile disclaimer is not defined. | Wording in Req 12.6 to 12.10. | Confirm wording. |
| A15 | The "business domain" list values are not defined. | Predefined list including "Other" (Req 8.5). | Provide the list. |
| A16 | The step "Preparing the proposed cloud architecture" overlaps with the architecture generation shown on New App-2. | Step 10 simulates the work. The Architecture_Generator result is available on New App-2. | Confirm whether the architecture is computed in Step 10 or on New App-2. |
| A17 | The Spanish and Brazilian Portuguese wording of "regional alternative for Chile" (Req 12.6) is not defined. | `es`: "alternativa regional para Chile". `pt-BR`: "alternativa regional para o Chile". The São Paulo name and code stay unchanged. | Confirm the wording of the translated disclaimers (Req 12.9, 12.10) and label. |
| A18 | Requirement 12.12 asks for thousands separators, but the `Intl` rules for `es` omit the separator for four-digit numbers by default. | Separator always applied for values of 1,000 or more in every Locale (Req 26.3). | Confirm. |
| A19 | The Locale used by a generation retry or by a language change during generation is not stated by the approved decisions. | The Generation_Locale captured at generation start is kept for the whole generation, including retry (Req 27.2). | Confirm. |
| A20 | Behavior when the preference changes in another open tab is not stated. | No synchronization required (Req 28.9). | Confirm. |
| A21 | Whether the Studio offers a control to regenerate the artifact in the new language is not stated. | No such control. The artifact language is shown on New App-2 and the user restarts the workflow to generate in another language (Req 27.9, 27.11). | Confirm if a regenerate control is wanted. |
| A22 | Whether catalog search matches only the displayed language is not stated. | Search matches the text displayed in the Active_Locale (Req 24.22). | Confirm. |
| A23 | Whether Legacy_Application technology and version names are translatable is not stated. | They are technical names and are not translated (Req 24.13). | Confirm. |
| A24 | The scenario titles "Quantum App Modernization" and "Quantum Solution Development" could be product names or translatable titles. | Treated as product names, unchanged in every Locale (Req 2.1, 24.13). | Confirm. |

### Missing Requirements (added here as proposals for review)

1. Accessibility requirements were not stated by the user. Requirement 18 adds WCAG 2.1 AA as a proposal.
2. Browser support, performance targets, and static hosting were not stated. Requirement 19 proposes them.
3. Behavior on page reload, deep links, and browser back or forward was not stated. Requirements 3, 5, and 9 propose redirect to the first screen of the workflow.
4. Cancel and abort behavior of simulations was not stated. Requirements 3.3, 5.15, 9.15, and 15.5 propose it.
5. Failure injection and retry were not stated, though "error states" are required. Requirements 5.12, 9.12, and 15.4 propose it.
6. Blocked pop-up handling and an HTML download alternative were not stated. Requirement 10.13 and 10.14 propose them.
7. Security of generated HTML (escaping, no external resources, noopener) was not stated. Requirements 8.20, 10.5, 10.11, and 10.17 propose it.
8. Source of truth for the mock AWS price data and the assumed usage profile was not stated. Requirement 12.15 proposes a displayed usage profile.
9. Reduced-motion support is not stated. Requirements 5.16 and 9.16 propose it.
10. The mapping from Template to services (for example which Templates use RDS and which use DynamoDB, and which use Bedrock) is not defined and is needed in the design phase.
11. The content of the sample legacy applications (number of entries, names, descriptions) is not defined. A minimum of one per stack is proposed. A larger set (for example 12 to 18) is recommended for search and filter demonstrations.
12. Print or export of the architecture and cost comparison (PDF, image) is not requested and is excluded unless confirmed.
13. Analytics is not requested and is excluded unless confirmed. Internationalization and theming (dark mode) are now in scope (Requirements 23 to 29).
14. The deployment target of the Studio is not specified. Static hosting is assumed (Requirement 19.4).

### Technical Risks

| ID | Risk | Impact | Proposed mitigation |
|----|------|--------|---------------------|
| R1 | Blob URL tabs can be blocked by pop-up blockers, especially on iOS Safari when opened after an asynchronous delay. | The Generated_Application cannot be shown. | Open the tab directly inside the click handler, provide a download fallback (Req 10.13, 10.14). |
| R2 | The Blob document inherits the Studio origin and, with user-provided text, can allow script injection. | Security issue in the demo. | Escape all user text, avoid inline event handlers built from user data, and open with noopener (Req 8.20, 10.11, 10.17). |
| R3 | Generating nine different realistic HTML applications plus a custom variant is a large amount of content. | Schedule and bundle-size risk. | Use a data-driven template engine with per-Template mock data modules, and lazy-load the generator. |
| R4 | The architecture diagram can be hard to render responsively and accessibly. | Poor mobile experience. | Use SVG or CSS grid with a stacked mobile layout and a text alternative (Req 11.10 to 11.14). |
| R5 | Users may take the mock prices as real AWS prices, or take São Paulo as a Chile region. | Reputational and misinformation risk. | Required disclaimers and exact labels, with automated tests (Req 12.6 to 12.10, 20.12). |
| R6 | Mock prices may drift far from real AWS pricing and mislead the regional comparison (São Paulo is usually more expensive than us-east-1). | Credibility of the demo. | Seed mock price data from approximate public price ratios and review it before release, while keeping the "illustrative" label. This risk requires a decision on whether the mock should reflect that São Paulo is generally costlier. |
| R7 | Timer-based simulations are hard to test and can leak when the user navigates away. | Flaky tests, memory leaks. | Use cancellable services with AbortSignal, a pure reducer, and fake timers (Req 15.5, 15.11, 16.4). |
| R8 | React StrictMode double-invokes effects in development and can start the simulation twice. | Duplicate simulations. | Idempotent start guard and cleanup in effects (Req 17.6, Edge case 4). |
| R9 | No persistence means a reload loses all progress. | Demo disruption. | Accept and redirect (Req 3.7, 5.17, 9.17). Persisting workflow state, including in session storage, is not allowed. Only the User_Preferences may be stored (Req 16.7, 28). |
| R10 | Service contracts designed for mocks may not fit a future real API (pagination, auth, long-running jobs, streaming progress). | UI changes needed later, violating Req 1.11. | Design the contracts around asynchronous jobs with progress events, pagination-ready queries, and typed errors, and review with the backend team. |
| R11 | shadcn/ui components rely on Radix and Tailwind configuration, and have accessibility behavior that tests must account for. | Setup effort, test complexity. | Establish the base setup first, and test with Testing Library. |
| R12 | Mobile-first adaptation of data-dense tables (catalog and cost table) risks a shrunk desktop design, which the user prohibited. | Requirement violation. | Define explicit mobile layouts (cards) in design, and verify through responsive tests (Req 14, 20.13). |
| R13 | Automatic navigation after completion can surprise screen reader users or prevent the audience from reading the final state. | Accessibility and usability. | Announce completion through a live region and allow a configurable delay (Req 5.9, 17.5). |
| R14 | Real-time viewport tests in jsdom cannot evaluate CSS media queries. | Responsive tests are weak. | Use a browser-based test runner (for example Playwright) for responsive checks in addition to unit tests. |
| R15 | Requirements 4.18, 7.4, 8.16 add state retention that increases the state surface. | More defects. | Cover with reducer tests (Req 16.4, 20.16). |
| R16 | A flash of the wrong theme before the application mounts. | Poor first impression, accessibility discomfort. | Apply the Resolved_Theme with bundled code before first paint and test it (Req 23.12, 19.12). |
| R17 | Spanish text remains hard-coded in services, mocks, and domain logic and is not translated. | Mixed-language screens. | Message_Descriptors, a catalog completeness test, and contract tests (Req 24.11, 25, 20.19, 20.20). |
| R18 | A Locale change during a simulation restarts it or loses progress, or leaves stale text. | Demo disruption. | Store descriptors in the Workflow_State and resolve at render time (Req 25.6 to 25.9, 16.9). |
| R19 | Longer English or Portuguese text breaks layouts at 320 px. | Responsive and accessibility failures. | Test the longest text per Locale (Req 24.20, 14.13). |
| R20 | Dark theme colors fail contrast, especially accent, status, and diagram colors. | WCAG failures. | Token-pair contrast tests and accessibility checks in both themes (Req 23.14, 20.15, 20.17). |
| R21 | `localStorage` is blocked or throws in private modes. | Crash at start. | Guarded access with in-memory fallback (Req 28.5). |
| R22 | The generated artifact language differs from the Studio language after a switch and confuses the user. | Perceived defect. | Show the artifact language on New App-2 (Req 27.9). |
| R23 | Existing tests and mocks assume Spanish text and no storage. | Test failures. | Update tests to the new contracts (Req 29.7). |

## Deferred Deliverables Traceability

| User-requested deliverable | Where it is addressed |
|----------------------------|-----------------------|
| 1. User stories and acceptance criteria | Requirements 1 to 22 (this document) |
| 2. Functional and non-functional requirements | Requirements 2 to 12 (functional); 13 to 19 (non-functional) |
| 3. Edge cases and validation rules | Edge Cases and Validation Rules section; Requirement 8 |
| 4. Proposed technical architecture | Design phase (Requirement 21.2); constraints in Requirement 1 |
| 5. Component and service responsibilities | Design phase (Requirement 21.2); constraints in Requirements 1, 6.6, 15 |
| 6. Data structures and TypeScript interfaces | Requirement 22 (scope); field-level shape in design phase |
| 7. Navigation and state management strategy | Requirements 3 and 16 (scope); strategy in design phase |
| 8. Testing strategy | Requirement 20 (scope); detailed strategy in design phase |
| 9. Implementation task plan with dependencies | Tasks phase (Requirement 21.3) |

## Theme and Multilingual Traceability

| Capability | Requirements | Test requirements |
|------------|--------------|-------------------|
| Theme selection, System default, persistence, no flash, contrast, responsive selector | 13, 23, 28, 14.13, 18.5 | 20.15, 20.17 |
| Language selection, default and fallback, persistence, `lang`, title, announcements | 18.7, 18.8, 24, 28 | 20.18, 20.19 |
| Service and domain message contracts | 15.10, 15.12, 16.9, 22.5, 25 | 20.20 |
| Language switch during active simulation | 5.18, 5.19, 9.18, 9.19, 25.7 to 25.9 | 20.21 |
| Locale formatting | 6.10, 12.12, 12.17, 26 | 20.22 |
| Generated HTML localization and light independence | 9.20, 10.15, 10.16, 10.22, 27 | 20.9, 20.23 |
| Persistence boundaries | 16.7, 16.10, 28 | 20.24 |
| Regression | 29 | 20.6, 20.7, 20.25 |
