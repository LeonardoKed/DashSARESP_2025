import pandas as pd
import json

df = pd.read_excel("Referencia Resultados Provao SARESP 2025.xlsx")

lista_json = [
    {
        "escola": row["NOMESC"],
        "serie": row["SERIE_ANO"],
        "portugues": 0 if pd.isna(row["acertos_lp"]) else int(row["acertos_lp"]),
        "matematica": 0 if pd.isna(row["acertos_mat"]) else int(row["acertos_mat"])
    }
    for _, row in df.iterrows()
]

with open("resultado.json", "w", encoding="utf-8") as f:
    json.dump(lista_json, f, ensure_ascii=False, indent=4)
