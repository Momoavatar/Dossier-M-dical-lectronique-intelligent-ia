import Layout from "../components/Layout";
import { useAuth } from "../components/AuthContext";
import { 
  Stethoscope, 
  Users, 
  Shield,
  Activity,
  Heart,
  CheckCircle
} from "lucide-react";

const UserDashboard = () => {
  const { email, roleName } = useAuth();

  const displayName = (email: any, role: any) => {
    if (!email) return "";
    const [part1, part2] = email.split("@")[0].split(".");
    const capitalize = (str: string) =>
      str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";
    let name = "";
    if (part1 && part2) {
      name = `${capitalize(part1)} ${part2.toUpperCase()}`;
    } else {
      name = capitalize(part1 || "");
    }
    if (role === "MEDECIN") {
      name = `Dr ${name}`;
    }
    return name;
  };

  const displayRole = (role: any) => {
    switch (role) {
      case "ADMIN":
        return "Administrateur";
      case "RH":
        return "Ressource humaine";
      case "MEDECIN":
        return "Médecin";
      case "INFIRMIERE":
        return "Infirmier(e)";
      default:
        return role;
    }
  };

  const appFeatures = [
    {
      icon: <Heart className="w-6 h-6 text-red-500" />,
      title: "Suivi Médical Complet",
      description: "Gestion centralisée des dossiers médicaux et consultations"
    },
    {
      icon: <Activity className="w-6 h-6 text-blue-500" />,
      title: "Tableaux de Bord",
      description: "Métriques et statistiques en temps réel"
    },
    {
      icon: <Shield className="w-6 h-6 text-green-500" />,
      title: "Sécurité Renforcée",
      description: "Contrôle d'accès basé sur les rôles et permissions"
    },
    {
      icon: <Users className="w-6 h-6 text-purple-500" />,
      title: "Gestion Multi-utilisateurs",
      description: "Support pour différents types d'utilisateurs (Médecin, RH, Admin)"
    }
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 p-6">
        {/* Hero Section */}
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-blue-100 rounded-full">
                <Stethoscope className="w-16 h-16 text-blue-600" />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-blue-900 mb-4">
              Bienvenue sur le Portail Médical
            </h1>
            <div className="bg-white rounded-lg shadow-md p-6 max-w-md mx-auto mb-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                {displayName(email, roleName)}
              </h2>
              <p className="text-lg text-blue-600 font-medium">
                {displayRole(roleName)}
              </p>
            </div>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Votre plateforme centralisée pour la gestion médicale des employés. 
              Accédez facilement aux dossiers médicaux, consultations et outils d'administration.
            </p>
          </div>


          {/* Features Section */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-12">
            <h3 className="text-3xl font-bold text-center text-gray-800 mb-8">
              Fonctionnalités Principales
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {appFeatures.map((feature, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      {feature.icon}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold text-gray-800 mb-2">
                      {feature.title}
                    </h4>
                    <p className="text-gray-600">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white rounded-xl shadow-lg p-6 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <h4 className="text-2xl font-bold text-gray-800 mb-2">Multi-rôles</h4>
              <p className="text-gray-600">Support pour Médecin, RH, Admin</p>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-6 h-6 text-green-600" />
              </div>
              <h4 className="text-2xl font-bold text-gray-800 mb-2">Sécurisé</h4>
              <p className="text-gray-600">Contrôle d'accès granulaire</p>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Activity className="w-6 h-6 text-purple-600" />
              </div>
              <h4 className="text-2xl font-bold text-gray-800 mb-2">Temps Réel</h4>
              <p className="text-gray-600">Métriques et statistiques live</p>
            </div>
          </div>

          {/* Call to Action */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-8 text-center text-white">
            <h3 className="text-3xl font-bold mb-4">
              Prêt à commencer ?
            </h3>
            <p className="text-xl mb-6 opacity-90">
              Explorez les fonctionnalités disponibles depuis le menu de navigation
            </p>
            <div className="flex justify-center items-center space-x-2">
              <CheckCircle className="w-5 h-5" />
              <span className="text-lg">Plateforme opérationnelle et prête à l'emploi</span>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default UserDashboard;
