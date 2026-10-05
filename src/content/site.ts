export const navigation = [
  { label: "Home", path: "/" },
  { label: "Learn", path: "/learn" },
  { label: "Playground", path: "/playground" },
  { label: "Build", path: "/build" },
  { label: "Next", path: "/next" },
  { label: "Team", path: "/team" },
] as const;

export const homeContent = {
  eyebrow: "A field guide to generative adversarial networks",
  title: "The model that taught a computer to imagine.",
  subtitle:
    "A little about the machines learning to make art, faces and whole new worlds — by trying to fool each other.",
  artFactLead: "A made-up face made real.",
  artFact: "In 2018, a portrait created with an AI system sold at Christie’s for $432,500.",
  artFactNote: "One of the first AI-generated artworks to enter the auction room.",
  chapterOneLabel: "01 · THE HOOK",
  chapterTwoLabel: "02 · THE QUESTION",
  question: "Can two networks teach each other to create?",
  explanation:
    "Imagine an art forger and a detective, learning side by side. One makes convincing fakes; the other gets better at spotting them. Their back-and-forth is the unlikely engine behind a family of generative models called GANs.",
  formalLead: "The aim, in one small line",
  formal: "learn p_g(x) to match p_data(x)",
  formalNote: "No density estimation. No labels. Just a game between two networks.",
  citation: "Goodfellow et al. · 2014",
  chapterTwoAside: "Two players. One shared lesson.",
  placeholderEyebrow: "Still taking shape",
  placeholderMessage:
    "This chapter is part of the next field-guide release. For now, head back to the opening pages.",
  backHome: "Back to the field guide",
} as const;

export const interfaceContent = {
  skipToContent: "Skip to content",
  homeLinkLabel: "Two Networks, One Game — home",
  brandName: "Two Networks",
  brandTagline: "one game · a field guide",
  navigationLabel: "Main navigation",
  routeLoading: "Opening the field notes…",
  genericPageTitle: "Page",
  artworkLabel: "A note about AI-generated art",
  artworkAlt: "Abstract printed portrait in peach and ink",
  artworkFigure: "FIG. 01",
  machineStamp: "IMAGINED BY A MACHINE",
  footerContext: "Made for a machine learning seminar",
  footerNote: "Notes from the curious side of machine learning",
} as const;

export const homeChapters = {
  gameLabel: "03 · THE GAME",
  gameTitle: "A tiny rivalry with a surprisingly big idea.",
  gameIntro:
    "A Generator turns random noise into a sample. A Discriminator compares it with real examples and makes a call. Each round gives the other network a reason to improve.",
  gameHint: "Hover, focus or tap a part of the drawing to meet a player.",
  diagramLabel: "Diagram of a generator and discriminator competing",
  noiseLabel: "Noise z",
  noiseDetail: "A handful of random numbers: the Generator’s starting material.",
  generatorLabel: "Generator",
  generatorDetail: "Turns random noise into a new sample that could pass for real.",
  fakeLabel: "Fake sample",
  fakeDetail: "A generated example. It is not copied from the real training set.",
  discriminatorLabel: "Discriminator",
  discriminatorDetail: "Looks at real and generated examples, then estimates which is which.",
  realLabel: "Real sample",
  realDetail: "An example from the real data distribution, shown to the Discriminator.",
  scoreLabel: "Real / fake score",
  scoreDetail: "A probability-like score: close to 1 means ‘real’; close to 0 means ‘generated’.",
  feedbackLabel: "Feedback",
  feedbackDetail: "The score sends a learning signal back through both networks.",
  mathLabel: "04 · THE MATHS, KINDLY",
  mathTitle: "An equation with two different ambitions.",
  mathEquation: String.raw`\min_G \max_D V(D,G) = \mathbb{E}_{x \sim p_{\mathrm{data}}}[\log D(x)] + \mathbb{E}_{z \sim p_z}[\log(1 - D(G(z)))]`,
  mathAlt:
    "Minimize over G and maximize over D the expected log of D of real x, plus the expected log of one minus D of generated G of z.",
  readAloud: "Read it aloud",
  hideReadAloud: "Hide the plain-English version",
  plainEnglish:
    "The Discriminator tries to maximise this objective by spotting generated samples. The Generator tries to minimise it by making those samples harder to spot. They learn in alternating backpropagation steps.",
  mathLoading: "Setting the equation in type…",
  mathLoadError: "The equation could not be loaded. Reload the page to try again.",
  citation: "Goodfellow et al. · Generative Adversarial Nets · 2014",
  invitationLabel: "05 · YOUR TURN",
  invitationTitle: "Ready to watch the argument unfold?",
  invitationText:
    "Turn the learning dial on a tiny GAN, or roll fresh noise into a handwritten digit.",
  tinyGanLink: "Play with the tiny GAN",
  digitLink: "Make a digit",
  generatorTag: "GENERATOR",
  discriminatorTag: "DISCRIMINATOR",
} as const;

export const learnContent = {
  eyebrow: "A closer look at the two-network game",
  learnMark: "FIELD NOTES",
  title: "Learn the shape of the game.",
  intro:
    "From the training objective to the questions researchers are still working on: a short guided tour of GANs.",
  objectiveLabel: "01 · WHAT YOU’LL LEARN",
  objectiveTitle: "Four things to take away.",
  objectives: [
    {
      number: "01",
      title: "Understand the architecture",
      description: "See how the Generator and Discriminator fit together.",
    },
    {
      number: "02",
      title: "Learn adversarial training",
      description: "Follow the alternating updates that teach both networks.",
    },
    {
      number: "03",
      title: "Explore real-world impact",
      description: "Connect the method to images, translation and creative tools.",
    },
    {
      number: "04",
      title: "Spot open challenges",
      description: "Recognise mode collapse, instability and questions of use.",
    },
  ],
  whyLabel: "02 · WHY IT MATTERS",
  whyTitle: "Generation as a competition.",
  whyItems: [
    {
      number: "01",
      title: "From blur to detail",
      description:
        "Earlier generative approaches often produced blurry samples. Adversarial learning offered a way to push outputs toward sharper, more convincing detail.",
    },
    {
      number: "02",
      title: "A new training idea",
      description:
        "Instead of only measuring a reconstruction error, GANs make generation a competitive game between a maker and a critic.",
    },
    {
      number: "03",
      title: "Results you can see",
      description:
        "Generated images make progress — and failure — unusually tangible. That visibility helped bring generative modelling into wider conversation.",
    },
    {
      number: "04",
      title: "An active legacy",
      description:
        "GANs shaped image synthesis and inspired new research, while also raising questions about reliability, authorship and misuse.",
    },
  ],
  timelineLabel: "03 · A FEW MILESTONES",
  timelineTitle: "The ideas keep moving.",
  timelineHint: "Select a milestone to open its field note.",
  timeline: [
    {
      year: "2014",
      title: "Original GAN",
      detail:
        "Ian Goodfellow and collaborators introduce a framework that pits a generative model against a discriminative one.",
    },
    {
      year: "2015",
      title: "DCGAN",
      detail:
        "Deep convolutional GANs establish practical architectural guidelines for learning useful image representations.",
    },
    {
      year: "2017",
      title: "CycleGAN",
      detail:
        "Unpaired image-to-image translation shows how one visual domain can be mapped to another without matched examples.",
    },
    {
      year: "2018",
      title: "BigGAN",
      detail:
        "Scaling model capacity and training data pushes class-conditional image synthesis to higher fidelity.",
    },
    {
      year: "2019",
      title: "StyleGAN",
      detail:
        "A style-based Generator gives more control over visual attributes and produces striking face synthesis.",
    },
    {
      year: "2021+",
      title: "Diffusion models",
      detail:
        "A different generative approach gains ground: learn to reverse a gradual noising process, often with stable training.",
    },
  ],
} as const;

export const playgroundContent = {
  tinyChapterLabel: "01 · LEARN BY DOING",
  eyebrow: "A small laboratory for adversarial learning",
  title: "The playground.",
  intro:
    "Watch the two-network game learn in real time. Adjust the data, change the learning rate, or push the Generator into a collapse.",
  tabsLabel: "Choose a playground",
  trainingControlsLabel: "Training controls",
  tinyTab: "Tiny GAN",
  digitTab: "Digit Maker",
  tinyTitle: "A GAN with one job: learn a line.",
  tinyIntro:
    "This little Generator maps one random number to one number. The Discriminator tries to tell generated samples from real ones. No ML library — just small networks learning by gradient descent.",
  dataLabel: "Real data",
  gaussianOption: "One bell curve",
  mixtureOption: "Two bumps",
  learningRateLabel: "Learning rate",
  workerStamp: "OFF THE MAIN THREAD",
  playButton: "Play",
  pauseButton: "Pause",
  stepButton: "Step once",
  resetButton: "Reset",
  breakButton: "Break it",
  generatorLegend: "Generated · Generator",
  realLegend: "Real data",
  discriminatorLegend: "Discriminator score",
  runningStatus: "Training",
  pausedStatus: "Paused",
  currentStepLabel: "Current step",
  workerStampLabel: "Training runs in a web worker",
  chartLabel:
    "Live chart of real and generated sample distributions with the Discriminator’s realness score.",
  generatorLossLabel: "Generator loss",
  discriminatorLossLabel: "Discriminator loss",
  trainingCaption:
    "Both networks are taking turns: one learns to make samples, the other learns to spot them.",
  pausedCaption:
    "Training is paused. Step once to watch the next update, or press Play to continue.",
  gaussianCaption: "The target is one smooth Gaussian bell curve.",
  mixtureCaption: "The target has two peaks. Can the Generator learn both?",
  collapseCaption:
    "The Generator has stopped responding to noise. Its samples bunch into one narrow mode — a small, visible example of mode collapse.",
  breakDescription:
    "A teaching switch: silence the Generator’s noise pathway and watch its variety collapse.",
  workerError: "The Tiny GAN worker could not start. Reload this page to try again.",
  canvasEmptyLabel: "The training chart is waiting for its first worker update.",
  canvasError: "The chart canvas is unavailable in this browser.",
  digitChapterLabel: "02 · THE GENERATOR AT WORK",
  digitModelStamp: "ONNX\nIN YOUR BROWSER",
  digitTitle: "Roll a little noise into a handwritten digit.",
  digitIntro:
    "A trained DCGAN Generator turns 100 noise values into a 28 × 28 image. The model runs in this browser through ONNX Runtime Web.",
  digitLoading: "Loading the Generator and its browser runtime…",
  digitModelMissing:
    "The trained ONNX model is not in public/models yet. Run the training and export commands in ml/README.md, then try again.",
  digitLoadError: "The digit model could not be loaded.",
  digitRunError: "The Generator could not make this sample.",
  digitRuntimeError: "The ONNX browser runtime could not start.",
  digitReady: "The Generator is ready. Roll the dice to make a new sample.",
  rollButton: "Roll the dice",
  gridButton: "Make a 4 × 4 grid",
  singleButton: "Back to one digit",
  downloadButton: "Download PNG",
  downloadFilename: "two-networks-digit.png",
  retryLoadButton: "Try loading again",
  interpolationLabel: "Between two sampled latents",
  directionLabel: "Second latent direction",
  interpolationStart: "First sample",
  interpolationEnd: "Second sample",
  noiseStripLabel: "Latent noise vector",
  generatedDigitLabel: "Generated handwritten digit",
  generatedGridLabel: "Sixteen generated handwritten digits",
  outputNote: "A single 28 × 28 sample, drawn with crisp pixels.",
  noiseDirectionPositive: "Positive latent values",
  noiseDirectionNegative: "Negative latent values",
  latentNote:
    "The first control blends two sampled noise vectors. The second nudges that path along another sampled direction.",
  gridLoading: "Generating sixteen digits…",
  downloadError: "This browser could not create the PNG download.",
  offlineCacheStatus:
    "This model and the page assets can be reused offline on this device after they have loaded.",
} as const;

export const buildContent = {
  eyebrow: "From paper to pixels",
  seal: "MNIST\nFIELD LOG",
  title: "How we built the little machine.",
  intro:
    "A compact DCGAN turns a vector of noise into a 28 × 28 handwritten digit. Here is the route from seminar reading to a browser-ready model.",
  approachLabel: "01 · OUR FIVE-STEP ROUTE",
  approachTitle: "Theory first. Samples last.",
  steps: [
    {
      number: "01",
      title: "Study the theory",
      description: "Get clear on the Generator, Discriminator and minimax objective.",
    },
    {
      number: "02",
      title: "Review the papers",
      description: "Trace the original GAN idea and convolutional follow-ups.",
    },
    {
      number: "03",
      title: "Design the architecture",
      description: "Choose a small DCGAN shape that maps noise to a 28 × 28 image.",
    },
    {
      number: "04",
      title: "Implement and train",
      description: "Alternate updates on MNIST and save fixed-noise snapshots.",
    },
    {
      number: "05",
      title: "Evaluate and extend",
      description: "Inspect loss trends and sample grids before exporting to ONNX.",
    },
  ],
  choiceLabel: "02 · THE MODEL",
  choiceTitle: "Why a DCGAN?",
  choiceText:
    "Deep Convolutional GANs are well documented, use familiar convolutional blocks, and are compact enough to experiment with on modest hardware. They make a useful teaching model — not a guarantee of stable training.",
  choiceReasons: [
    "Convolutional layers suit small images.",
    "The architecture is easy to inspect and reproduce.",
    "MNIST keeps the data and output size approachable.",
  ],
  generatorLabel: "Generator · peach",
  generatorText:
    "A 100-number noise vector grows through transposed convolutions: 1 × 1 to 7 × 7, then 14 × 14, then 28 × 28. Batch normalization and ReLU help the hidden blocks learn; Tanh maps pixels to the training range.",
  generatorRoute: "z (100) → 7 × 7 → 14 × 14 → 28 × 28",
  discriminatorLabel: "Discriminator · sky",
  discriminatorText:
    "Convolutions reduce a 28 × 28 input to a single real/fake probability. LeakyReLU keeps gradients flowing through negative activations; the final probability is compared with real and generated labels.",
  discriminatorRoute: "28 × 28 → 14 × 14 → 7 × 7 → one score",
  trainingLabel: "03 · THE TRAINING LOOP",
  trainingTitle: "Take turns; keep the target fixed.",
  trainingText:
    "We train on MNIST’s 60,000 training digits. First the Discriminator sees real images and detached generated images. Then the Generator gets a turn to make its latest fakes look real to that updated Discriminator.",
  trainingSettings: "Binary cross-entropy · Adam · learning rate 0.0002 · β₁ 0.5 · β₂ 0.999",
  discriminatorUpdateTitle: "First: train the critic.",
  discriminatorRound: "01",
  discriminatorUpdateText:
    "Show it real digits with a real label, then generated digits with a fake label. The Generator is held still for this update.",
  generatorUpdateTitle: "Next: train the maker.",
  generatorRound: "02",
  generatorUpdateText:
    "Pass fresh generated digits through the Discriminator, but ask for real labels. The learning signal updates only the Generator.",
  fixedNoiseText:
    "A fixed noise batch is reused for epoch snapshots, so changes in the contact sheet reflect learning rather than a new roll of the dice.",
  lossesLabel: "04 · WHAT THE LOSSES SAY",
  lossesTitle: "Two curves, not a scoreboard.",
  lossesDescription:
    "The losses show how each player is responding to the other. Neither curve is expected to fall smoothly on its own; look for a training balance, then inspect the images.",
  illustrativeBadge: "Illustrative starter curve",
  trainedBadge: "Generated from a training run",
  illustrativeNote:
    "These starter values are illustrative, not measured from a trained model. Run the CPU training command in ml/README.md to replace them with actual epoch losses.",
  epochLabel: "Sample epoch",
  sampleTitle: "A contact sheet through time.",
  sampleHint: "Move the slider to compare fixed-noise samples from saved epochs.",
  noSamples:
    "No sample grids have been generated yet. Run the training script to create the first epoch contact sheet.",
  loading: "Gathering the training notes…",
  dataLoadError: "Training artifacts could not be loaded.",
  chartError: "The loss chart canvas is unavailable in this browser.",
  invalidLossData: "The losses file does not match the expected epoch format.",
  invalidSampleData: "The sample index does not contain a valid list of epochs.",
  sampleImageError: "This sample image is missing. Re-run training to rebuild the contact sheets.",
  sampleImageAltPrefix: "8 by 8 grid of generated MNIST digits from epoch",
  chartAlt:
    "Canvas plot of Generator and Discriminator loss by epoch. Values are provided from the losses data file.",
  generatorLegend: "Generator",
  discriminatorLegend: "Discriminator",
  epochWord: "Epoch",
  lossAxisLabel: "Loss",
  epochAxisLabel: "Epoch",
} as const;

export const nextContent = {
  eyebrow: "The research keeps moving",
  title: "What comes after the game?",
  intro:
    "GANs opened a vivid path into generative modelling. Here are a few directions we would like to explore next — and one responsibility we cannot set aside.",
  cards: [
    {
      number: "01",
      status: "Built for this guide",
      title: "Working mini-GAN",
      description:
        "Train a tiny adversarial pair in your browser. Change its data, turn its learning rate, and see what happens when the Generator collapses.",
      action: "Open the Tiny GAN",
      href: "/playground?demo=tiny",
      tone: "peach",
    },
    {
      number: "02",
      status: "A useful comparison",
      title: "GANs and diffusion",
      description:
        "Compare adversarial training with a process that learns to remove noise step by step. Where do quality, control and training stability differ?",
      action: null,
      href: null,
      tone: "sky",
    },
    {
      number: "03",
      status: "A natural next experiment",
      title: "Conditional GANs",
      description:
        "Give the Generator a label as well as noise. A digit choice could steer the same model toward a chosen class instead of an arbitrary sample.",
      action: null,
      href: null,
      tone: "butter",
    },
    {
      number: "04",
      status: "A shared responsibility",
      title: "Responsible use",
      description:
        "Synthetic media can be playful, useful or deceptive. Respect consent, disclose generated content, and make room for people to question what they see.",
      action: null,
      href: null,
      tone: "sage",
    },
  ],
  responsibleLabel: "A note on synthetic media",
  responsibleTitle: "Make room for consent and context.",
  responsibleText:
    "Deepfakes can imitate a person without their knowledge and make false events look convincing. Do not create or share synthetic likenesses without consent. Label generated media clearly, preserve context, and pause before amplifying an image that could harm someone.",
  closing: "The next model should be judged by what it makes — and by what it makes possible.",
  stamp: "LOOK AHEAD",
  responsibleIndex: "04",
} as const;

export const teamContent = {
  eyebrow: "The people behind the pages",
  title: "Three students, one seminar.",
  seminarLabel: "Seminar context",
  seminarTitle: "Machine Learning Seminar",
  seminarTopic: "Generative Adversarial Networks",
  seminarText:
    "This field guide is our seminar project: a small, hands-on introduction to how two competing networks can learn to generate data.",
  authorsLabel: "Student authors",
  authors: ["Mohammed Mishalc", "Garvita Varshney", "Durga Prasad Patra"],
  quote: "Two networks arguing with each other can create things neither could make alone.",
  closingLabel: "End of field notes",
} as const;

export const deploymentContent = {
  title: "Two Networks, One Game",
  description:
    "An explorable Generative Adversarial Network guide and playground, built for a machine learning seminar.",
  readmeTitle: "Run the field guide",
  readmeIntro:
    "A static Vite, React and TypeScript app. No backend or environment secrets are required.",
  install: "Install dependencies",
  dev: "Start the local development server",
  build: "Create the production site in dist/",
  preview: "Preview the production build locally",
  test: "Run the Tiny GAN math tests",
  lint: "Run ESLint and Prettier checks",
  artifacts: "Train and export the MNIST model",
  deployment: "Deploy the static site",
  routeFallback:
    "Vercel and Netlify use the included SPA rewrites. GitHub Pages uses VITE_BASE_PATH and a 404.html fallback.",
  modelNote:
    "The ONNX model is a generated artifact, not checked in. Follow ml/README.md to create public/models/g.onnx before using Digit Maker.",
} as const;
