MODELS = {}


def model(name):
    def register(build):
        if name in MODELS:
            raise ValueError(f'Picture {name} is defined twice')
        MODELS[name] = build
        return build

    return register
