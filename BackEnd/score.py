import json

class Score: # Class for managing game scores and match results
    def __init__(self, filename):
        self.filename = filename # Store the filename used for saving game data

    def load_scores(self): # Load the current scores from the JSON file
        with open(self.filename, "r") as file:
            players_data = json.load(file)
            return players_data

    def update_scores(self, player): # Update the player's score after a goal
        data = self.load_scores()

        try: # Handle errors caused by invalid player keys
            data[player]["score"] += 1 # Increase the selected player's score by one
        except KeyError:
            return "Invalid Player" # Return an error message for an invalid player

        self.save_scores(data) # Save the updated scores
        return data

    def save_scores(self, data): # Method for saving game data to the JSON file
        with open(self.filename, "w") as file:
            json.dump(data, file, indent=4) # Write JSON data with four-space indentation

    def set_players(self, name_1, name_2): # Initialize both players for a new match
        data = self.load_scores()
        data["player_1"]["name"] = name_1 # Assign the name of the first player
        data["player_2"]["name"] = name_2 # Assign the name of the second player
        data["player_1"]["score"] = 0 # Reset the first player's score to zero
        data["player_2"]["score"] = 0 # Reset the second player's score to zero
        data["game_finished"] = False # Reset the game status for a new match
        self.save_scores(data) 

        return data

    def get_winner(self): # Determine the winner by comparing both scores
        data = self.load_scores()

        if data["player_1"]["score"] > data["player_2"]["score"]:
            return data["player_1"]["name"] # Return player one's name as the winner
        
        elif data["player_1"]["score"] < data["player_2"]["score"]:
            return data["player_2"]["name"]  # Return player two's name as the winner     
        
        else:
            return "Draw" # Return a draw if both scores are equal

