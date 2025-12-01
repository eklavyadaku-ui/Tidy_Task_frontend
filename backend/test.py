import google.generativeai as genai

genai.configure(api_key="AIzaSyCUohsWUr0hYR94jsbskyx3x0Sg2d05_C8")

models = genai.list_models()

for model in models:
    print(model.name)
