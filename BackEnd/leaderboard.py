import json

class Leaderboard:# Class for managing player statistics and rankings
    def __init__(self, filename):
        self.filename = filename # Store the JSON filename in the object

    def load_leaderboard(self): # Load the existing leaderboard data
        with open(self.filename, "r") as file:
            leaderboard_data = json.load(file)
            return leaderboard_data
    def save_leaderboard(self, data): # Save the updated leaderboard to the JSON file
        with open(self.filename, "w") as file:
            json.dump(data, file, indent=4)

    def register_player(self, name): # Register a new player in the leaderboard
        data = self.load_leaderboard()

        if name.strip().lower() in ("red", "blue"): # Ignore the default player names Red and Blue
            return data

        if name not in data:
            data[name] = { # Initialize the statistics for a new player
                "played": 0,
                "won": 0,
                "lost": 0,
                "draw": 0
            }
            self.save_leaderboard(data)
        return data

    def update_leaderboard(self, name_1, name_2, score_1, score_2):# Update player statistics after each match
        self.register_player(name_1)
        self.register_player(name_2)

        data = self.load_leaderboard()

        players = [ # Store each player's score and opponent's score
            (name_1, score_1, score_2),
            (name_2, score_2, score_1)
        ]

        for name, score, opponent_score in players: #running the for-loop for updating scores, and if it is RED or BLUE the loop skips
            if name.strip().lower() in ("red", "blue"):
                continue # Skip players using default names

            data[name]["played"] += 1 # Increase the number of matches played

            if score > opponent_score:
                data[name]["won"] += 1 # Increase the number of wins

            elif score < opponent_score:
                data[name]["lost"] += 1 # Increase the number of losses

            else:
                data[name]["draw"] += 1 # Increase the number of draw

        self.save_leaderboard(data) # Save the updated player statistics
        return data

    def get_ranking(self):
        data = self.load_leaderboard()
        rankings = [] # Create an empty list for player rankings

        for name in data:
            rankings.append((data[name]["won"], name)) # Store the number of wins and player name as a tuple

        rankings.sort(reverse=True) # Sort players from highest to lowest number of wins
        return rankings
