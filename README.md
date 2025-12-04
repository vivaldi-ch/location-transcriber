# Location Transcriber

This project is a NestJS application designed to identify and extract real-world locations mentioned in YouTube videos. It takes a YouTube URL, fetches the video's captions, and uses a Language Model to parse the text and return a list of mentioned places.

The backend is built with a decoupled, "pluggable" architecture, allowing for different services for captioning and place extraction to be easily swapped in and out.

## Project setup

```bash
# Install dependencies
$ npm install

# Set up environment variables
# Create a .env file in the root directory and add your Gemini API key:
# GEMINI_API_KEY=YOUR_API_KEY_HERE
```

## Running the App

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test
```

---

## Roadmap

### Phase 1: Core Backend (In Progress)

- [x] Set up a decoupled, testable backend architecture using NestJS.
- [x] **Caption Service**: Define an `ICaptionService` interface for fetching video captions.
- [x] **Initial Caption Implementation**: Implement the caption service using the `youtube-captions-scraper` library.
- [x] **Place Extractor Service**: Define an `IPlaceExtractorService` interface for identifying locations from text.
- [x] **Initial Place Extractor Implementation**: Implement the place extractor using the Google Gemini API.
- [x] **API Endpoint**: Create a core `/location` endpoint to orchestrate these services.
- [x] **Configuration**: Manage API keys and other settings securely using a `.env` file.

### Phase 2: Frontend UI

- [ ] Develop a simple web interface (e.g., using React or Vue) to allow users to easily interact with the backend.
- [ ] The UI will include an input field for the YouTube URL and a display area for the extracted locations.

### Phase 3: Enhancements & Alternatives

- [ ] **Google Maps Integration**: Convert the list of extracted place names into searchable Google Maps links.
- [ ] **Alternative Services**: Implement alternative "plugins" for the core interfaces to enhance robustness.
  - [ ] _Caption Service_: Explore using other scraper libraries or APIs if the current one proves to be unstable.
  - [ ] _Place Extractor Service_: Implement an alternative service using a different LLM (e.g., Groq) or a local NER library to allow for easy swapping.
- [ ] **Robustness**: Improve error handling and logging throughout the application.
