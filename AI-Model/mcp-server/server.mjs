import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import pkg from "pg";

const { Client } = pkg;

const db = new Client({
  host: "localhost",
  port: 5432,
  user: "mcp_reader",
  password: "password123",
  database: "gestionDossier",
});

await db.connect();
console.error("📡 Connected to PostgreSQL as mcp_reader");

const server = new Server(
  {
    name: "postgres-medicalfile-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Handler pour lister les outils disponibles
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_medical_file",
        description: "Retourne le dossier médical complet d'un patient avec ses consultations et constantes",
        inputSchema: {
          type: "object",
          properties: {
            patientNumberId: {
              type: "number",
              description: "L'identifiant unique du patient",
            },
          },
          required: ["patientNumberId"],
        },
      },
      {
        name: "search_patients",
        description: "Recherche des patients par nom, prénom ou matricule",
        inputSchema: {
          type: "object",
          properties: {
            searchTerm: {
              type: "string",
              description: "Terme de recherche (nom, prénom ou matricule)",
            },
          },
          required: ["searchTerm"],
        },
      },
      {
        name: "get_patient_consultations",
        description: "Récupère toutes les consultations d'un patient avec détails",
        inputSchema: {
          type: "object",
          properties: {
            patientNumberId: {
              type: "number",
              description: "L'identifiant unique du patient",
            },
          },
          required: ["patientNumberId"],
        },
      },
    ],
  };
});

// Handler pour exécuter les outils
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    if (name === "get_medical_file") {
      const id = args.patientNumberId;

      // Récupérer les infos du patient
      const employee = await db.query(
        `SELECT * FROM "Employee" WHERE "patientNumberId" = $1`,
        [id]
      );

      if (employee.rows.length === 0) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                status: "error",
                message: `Aucun patient trouvé avec l'ID ${id}`,
              }),
            },
          ],
        };
      }

      // Récupérer le dossier médical
      const medicalFile = await db.query(
        `SELECT * FROM "MedicalFile" WHERE "patientNumberId" = $1`,
        [id]
      );

      const medicalFileId = medicalFile.rows[0]?.medicalFileId;

      // Récupérer l'historique médical
      const medicalHistory = medicalFileId
        ? await db.query(
            `SELECT * FROM "MedicalHistory" WHERE "medicalFileId" = $1 ORDER BY "dateAntecedents" DESC`,
            [medicalFileId]
          )
        : { rows: [] };

      // Récupérer les visites annuelles
      const annualVisits = medicalFileId
        ? await db.query(
            `SELECT * FROM "AnnualMedicalVisit" WHERE "medicalFileId" = $1 ORDER BY year DESC`,
            [medicalFileId]
          )
        : { rows: [] };

      // Récupérer les consultations
      const consultations = await db.query(
        `SELECT * FROM "Consultation" WHERE "patientNumberId" = $1 ORDER BY "consultationDate" DESC`,
        [id]
      );

      const consultationIds = consultations.rows.map((c) => c.consultationId);

      // Récupérer les constantes
      let constants = [];
      if (consultationIds.length > 0) {
        const { rows } = await db.query(
          `SELECT c.*, ct.name as "constantTypeName", ct.unit 
           FROM "Constant" c
           JOIN "ConstantType" ct ON c."constantTypeId" = ct."constantTypeId"
           WHERE c."consultationId" = ANY($1::int[])
           ORDER BY c.date DESC`,
          [consultationIds]
        );
        constants = rows;
      }

      // Récupérer les diagnostics
      let diagnostics = [];
      if (consultationIds.length > 0) {
        const { rows } = await db.query(
          `SELECT d.*, dis.name as "diseaseName", dis."codeCim11"
           FROM "Diagnostic" d
           JOIN "Disease" dis ON d."diseaseId" = dis."diseaseId"
           WHERE d."consultationId" = ANY($1::int[])
           ORDER BY d."diagnosticDate" DESC`,
          [consultationIds]
        );
        diagnostics = rows;
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                status: "ok",
                data: {
                  employee: employee.rows[0],
                  medicalFile: medicalFile.rows[0] || null,
                  medicalHistory: medicalHistory.rows,
                  annualVisits: annualVisits.rows,
                  consultations: consultations.rows,
                  constants: constants,
                  diagnostics: diagnostics,
                },
              },
              null,
              2
            ),
          },
        ],
      };
    } else if (name === "search_patients") {
      const searchTerm = args.searchTerm;

      const result = await db.query(
        `SELECT "patientNumberId", matricule, employeefirstname, employeename, 
                email, "telNumber", sexe, department, poste, status
         FROM "Employee"
         WHERE LOWER(employeefirstname) LIKE LOWER($1)
            OR LOWER(employeename) LIKE LOWER($1)
            OR LOWER(matricule) LIKE LOWER($1)
         LIMIT 20`,
        [`%${searchTerm}%`]
      );

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                status: "ok",
                count: result.rows.length,
                patients: result.rows,
              },
              null,
              2
            ),
          },
        ],
      };
    } else if (name === "get_patient_consultations") {
      const id = args.patientNumberId;

      const consultations = await db.query(
        `SELECT c.*, 
                (SELECT json_agg(d.*)
                 FROM "Diagnostic" d
                 JOIN "Disease" dis ON d."diseaseId" = dis."diseaseId"
                 WHERE d."consultationId" = c."consultationId") as diagnostics,
                (SELECT json_agg(const.*)
                 FROM "Constant" const
                 WHERE const."consultationId" = c."consultationId") as constants,
                (SELECT json_agg(p.*)
                 FROM "Prescription" p
                 WHERE p."consultationId" = c."consultationId") as prescriptions
         FROM "Consultation" c
         WHERE c."patientNumberId" = $1
         ORDER BY c."consultationDate" DESC`,
        [id]
      );

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                status: "ok",
                count: consultations.rows.length,
                consultations: consultations.rows,
              },
              null,
              2
            ),
          },
        ],
      };
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({
            status: "error",
            message: `Outil inconnu: ${name}`,
          }),
        },
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({
            status: "error",
            message: error.message,
            stack: error.stack,
          }),
        },
      ],
      isError: true,
    };
  }
});

// Gestion de l'arrêt propre
process.on("SIGINT", async () => {
  console.log("\n🛑 Shutting down MCP server...");
  await db.end();
  process.exit(0);
});

// Démarrage du serveur avec le transport STDIO
const transport = new StdioServerTransport();
await server.connect(transport);

console.error("🚀 MCP Server ready on STDIN/STDOUT");
console.error("✅ Available tools: get_medical_file, search_patients, get_patient_consultations");