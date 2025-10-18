class OIDCConfig:
    def __init__(self, issuer: str = "", client_id: str = "", client_secret: str = ""):
        self.issuer = issuer
        self.client_id = client_id
        self.client_secret = client_secret

