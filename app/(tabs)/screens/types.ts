export type RootStackParamList = {
    Home: {nickname: string};
    Login: {nickname: string};
    UserDashboard: { agenteID: string; nickname: string };
};

export type UserDrawerParamList = {
  Inicio: { agenteID: string; nickname: string };
  Mapa: { agenteID: string; nickname: string };
  // Agrega más pantallas aquí si usas otras
};
