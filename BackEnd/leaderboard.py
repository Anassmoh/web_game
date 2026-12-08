import json

class Leaderboard:
    def __init__(self, filename):
        self.filename = filename

    def load_leaderboard(self):
        with open(self.filename, "r") as file:
            leaderboard_data = json.load(file)
            return leaderboard_data
    def save_leaderboard(self, data):
        with open(self.filename, "w") as file:
            json.dump(data, file, indent=4)

    def register_player(self, name):
        data = self.load_leaderboard()

        if name not in data:
            data[name] = {
                "played": 0,
                "won": 0,
                "lost": 0,
                "draw": 0
            }
            self.save_leaderboard(data)
        return data

    def update_leaderboard(self, name_1, name_2, score_1, score_2):
        self.register_player(name_1)
        self.register_player(name_2)

        data = self.load_leaderboard()
        data[name_1]["played"] += 1
        data[name_2]["played"] += 1

        if score_1 > score_2:
            data[name_1]["won"] += 1
            data[name_2]["lost"] += 1

        elif score_1 < score_2:
            data[name_2]["won"] += 1
            data[name_1]["lost"] += 1

        else:
            data[name_1]["draw"] += 1
            data[name_2]["draw"] += 1

        self.save_leaderboard(data)
        return data

    def get_ranking(self):
        data = self.load_leaderboard()
        rankings = []

        for name in data:
            rankings.append((data[name]["won"], name))

        rankings.sort(reverse=True)
        return rankings