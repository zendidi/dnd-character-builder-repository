# D&D 5e Character Builder

An interactive D&D 5e character sheet with a local encyclopedia powered by the [D&D 5e API](https://www.dnd5eapi.co/).

## Features

### Character Sheet Builder
- **Character Information**: Set character name, race, class, and level
- **Ability Scores**: Input and automatically calculate ability score modifiers (STR, DEX, CON, INT, WIS, CHA)
- **Race Details**: View detailed race information including ability bonuses, speed, size, and racial traits
- **Class Details**: View class information including hit die, proficiencies, and saving throws
- **Real-time Updates**: All data is fetched from the D&D 5e API and cached locally for performance

### Local Encyclopedia
- **Multiple Categories**: Browse spells, monsters, equipment, and magic items
- **Search Functionality**: Search through thousands of D&D 5e items by name
- **Detailed Views**: Click on any item to see comprehensive details
- **API Integration**: All data is fetched from the official D&D 5e API
- **Local Caching**: Results are cached to reduce API calls and improve performance

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- A modern web browser

### Installation

1. Clone the repository:
```bash
git clone https://github.com/zendidi/dnd-character-builder-repository.git
cd dnd-character-builder-repository
```

2. Install dependencies:
```bash
npm install
```

3. Start the application:
```bash
npm start
```

The application will open automatically in your default browser at `http://localhost:8080`.

### Alternative: Run without Node.js

You can also open `index.html` directly in your web browser without installing dependencies. Simply double-click the file or use a local web server of your choice.

## Usage

### Building a Character

1. **Enter Character Name**: Type your character's name in the character name field
2. **Select Race**: Choose from available D&D 5e races (e.g., Elf, Dwarf, Human)
3. **Select Class**: Choose your character class (e.g., Fighter, Wizard, Rogue)
4. **Set Level**: Enter your character level (1-20)
5. **Set Ability Scores**: Enter values for each ability score (1-20)
   - Modifiers are automatically calculated and displayed
6. **View Details**: Race and class details will appear below with relevant information

### Using the Encyclopedia

1. **Select Category**: Click one of the tabs (Spells, Monsters, Equipment, Magic Items)
2. **Search**: Enter a search term or leave blank to see all items
3. **Click Search**: Results will appear below (limited to 50 items)
4. **View Details**: Click any result to see comprehensive information
5. **Go Back**: Use the "← Back to results" button to return to the search results

### Example Searches

- **Spells**: "fireball", "healing", "detect"
- **Monsters**: "dragon", "goblin", "beholder"
- **Equipment**: "sword", "armor", "shield"
- **Magic Items**: "ring", "staff", "potion"

## API Reference

This application uses the [D&D 5e API](https://www.dnd5eapi.co/), a free and open-source API for D&D 5e data.

### Endpoints Used

- `/api/races` - Get all available races
- `/api/classes` - Get all available classes
- `/api/spells` - Get all spells
- `/api/monsters` - Get all monsters
- `/api/equipment` - Get all equipment
- `/api/magic-items` - Get all magic items

## Technology Stack

- **HTML5**: Structure and content
- **CSS3**: Styling with responsive grid layout
- **Vanilla JavaScript**: API integration and interactivity
- **D&D 5e API**: External data source
- **http-server**: Simple development server (optional)

## Features in Detail

### Ability Score Modifiers
The application automatically calculates ability score modifiers using the D&D 5e formula:
```
Modifier = floor((Ability Score - 10) / 2)
```

### Local Caching
To improve performance and reduce API calls, the application caches:
- Race and class lists on initial load
- Encyclopedia search results after first query
- Individual item details when viewed

### Responsive Design
The application features a responsive layout that works on:
- Desktop computers (1400px+)
- Tablets (768px - 1024px)
- Mobile devices (<768px)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.

## Acknowledgments

- [D&D 5e API](https://www.dnd5eapi.co/) for providing free access to D&D 5e data
- Wizards of the Coast for creating Dungeons & Dragons
- The open-source community for inspiration and support