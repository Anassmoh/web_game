import json

class Score:
    def __init__(self, filename):
        self.filename = filename

    def load_scores(self): 
        with open(self.filename, "r") as file:
            players_data = json.load(file)
            return players_data

    def update_scores(self, player):
        data = self.load_scores()

        try: #error handling for "KeyError" type
            data[player]["score"] += 1
        except KeyError:
            return "Invalid Player"

        self.save_scores(data)
        return data

    def save_scores(self, data):
        with open(self.filename, "w") as file:
            json.dump(data, file, indent=4)

    def set_players(self, name_1, name_2):
        data = self.load_scores()
        data["player_1"]["name"] = name_1
        data["player_2"]["name"] = name_2
        data["player_1"]["score"] = 0
        data["player_2"]["score"] = 0
        data["game_finished"] = False
        self.save_scores(data)

        return data

    def get_winner(self):
        data = self.load_scores()

        if data["player_1"]["score"] > data["player_2"]["score"]:
            return data["player_1"]["name"]
        
        elif data["player_1"]["score"] < data["player_2"]["score"]:
            return data["player_2"]["name"]       
        
        else:
            return "Draw"

