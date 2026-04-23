import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import AddHomeRoundedIcon from "@mui/icons-material/AddHomeRounded";
import PetsRoundedIcon from "@mui/icons-material/PetsRounded";
import AccessibleRoundedIcon from "@mui/icons-material/AccessibleRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import bgBrasilAbrigo from "./assets/bg-brasil-abrigo.svg";
import vaiNaWebLogo from "./assets/vainaweb-logo.svg";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

type Abrigo = {
  id: number;
  nome: string;
  endereco: string;
  bairro: string;
  cidade: string;
  telefone: string | null;
  capacidade_total: number;
  vagas_disponiveis: number;
  aceita_pets: number;
  acessibilidade: number;
  itens_necessarios: string | null;
  status: "aberto" | "lotado" | "fechado";
};

type Filtros = {
  cidade: string;
  bairro: string;
  nome: string;
  status: "" | "aberto" | "lotado" | "fechado";
  aceita_pets: "" | "1";
  acessibilidade: "" | "1";
  com_vagas: boolean;
};

type NovoAbrigo = {
  nome: string;
  endereco: string;
  bairro: string;
  cidade: string;
  telefone: string;
  capacidade_total: string;
  vagas_disponiveis: string;
  aceita_pets: number;
  acessibilidade: number;
  itens_necessarios: string;
  status: "aberto" | "lotado" | "fechado";
};

const filtrosIniciais: Filtros = {
  cidade: "",
  bairro: "",
  nome: "",
  status: "",
  aceita_pets: "",
  acessibilidade: "",
  com_vagas: false,
};

const novoAbrigoInicial: NovoAbrigo = {
  nome: "",
  endereco: "",
  bairro: "",
  cidade: "",
  telefone: "",
  capacidade_total: "",
  vagas_disponiveis: "",
  aceita_pets: 0,
  acessibilidade: 0,
  itens_necessarios: "",
  status: "aberto",
};

function App() {
  const [abrigos, setAbrigos] = useState<Abrigo[]>([]);
  const [filtros, setFiltros] = useState<Filtros>(filtrosIniciais);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [novoAbrigo, setNovoAbrigo] = useState<NovoAbrigo>(novoAbrigoInicial);
  const [snack, setSnack] = useState<{ open: boolean; type: "success" | "error"; msg: string }>({
    open: false,
    type: "success",
    msg: "",
  });

  const totalVagasDisponiveis = useMemo(
    () => abrigos.reduce((acc, abrigo) => acc + Number(abrigo.vagas_disponiveis || 0), 0),
    [abrigos],
  );

  const totalAbrigos = abrigos.length;

  async function carregarAbrigos(filtrosAtuais: Filtros = filtros) {
    setLoading(true);
    setErro("");

    try {
      const params = {
        cidade: filtrosAtuais.cidade || undefined,
        bairro: filtrosAtuais.bairro || undefined,
        nome: filtrosAtuais.nome || undefined,
        status: filtrosAtuais.status || undefined,
        aceita_pets: filtrosAtuais.aceita_pets || undefined,
        acessibilidade: filtrosAtuais.acessibilidade || undefined,
        com_vagas: filtrosAtuais.com_vagas ? "1" : undefined,
      };

      const response = await axios.get<Abrigo[]>(`${API_URL}/abrigos`, { params });
      setAbrigos(response.data);
    } catch (requestError: any) {
      const mensagem = requestError?.response?.data?.erro || "Nao foi possivel carregar os abrigos.";
      setErro(mensagem);
    } finally {
      setLoading(false);
    }
  }

  async function cadastrarAbrigo() {
    try {
      const payload = {
        ...novoAbrigo,
        capacidade_total: Number(novoAbrigo.capacidade_total),
        vagas_disponiveis: Number(novoAbrigo.vagas_disponiveis),
      };

      const response = await axios.post(`${API_URL}/abrigos`, payload);

      setSnack({
        open: true,
        type: "success",
        msg: response.data?.mensagem || "Abrigo cadastrado com sucesso.",
      });
      setOpenDialog(false);
      setNovoAbrigo(novoAbrigoInicial);
      carregarAbrigos();
    } catch (requestError: any) {
      const mensagem =
        requestError?.response?.data?.mensagem ||
        requestError?.response?.data?.erro ||
        "Nao foi possivel cadastrar o abrigo.";

      setSnack({ open: true, type: "error", msg: mensagem });
    }
  }

  useEffect(() => {
    carregarAbrigos();
  }, []);

  return (
    <Box
      className="min-h-screen bg-white"
      sx={{
        backgroundImage: `linear-gradient(rgba(255,255,255,0.92), rgba(255,255,255,0.96)), url(${bgBrasilAbrigo})`,
        backgroundPosition: "center top",
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
      }}
    >
      <Container maxWidth="lg" className="relative z-10 pt-8">
        <Paper className="mb-6 overflow-hidden rounded-2xl shadow-wave">
          <div className="relative bg-[linear-gradient(120deg,#1351B4,#168821)] px-6 py-8 text-white md:px-10">
            <div className="pointer-events-none absolute right-10 top-1/2 hidden h-32 w-44 -translate-y-1/2 items-center justify-center lg:flex">
              <img src={vaiNaWebLogo} alt="Logo Vai na Web" className="max-h-full w-full object-contain" />
            </div>
            <Typography variant="h1" className="mb-2 text-3xl md:text-5xl">
              Rede Abrigo
            </Typography>
            <Typography className="max-w-2xl text-white/90">
              Painel de apoio para localizar e cadastrar abrigos em cenarios de enchente.
            </Typography>
            <Typography variant="h2" className="mt-3 text-lg text-white/95 md:text-2xl">
              Sistema de Abrigos Humanitarios do Brasil
            </Typography>
            <div className="mt-4 h-1 w-32 rounded-full bg-govYellow" />

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} className="mt-5">
              <Chip
                icon={<PeopleAltRoundedIcon />}
                label={`${totalAbrigos} abrigos encontrados`}
                className="bg-white/15 text-white"
                sx={{ "& .MuiChip-icon": { color: "#111111" } }}
              />
              <Chip
                icon={<LocationOnRoundedIcon />}
                label={`${totalVagasDisponiveis} vagas disponiveis`}
                className="bg-white/15 text-white"
                sx={{ "& .MuiChip-icon": { color: "#d32f2f" } }}
              />
            </Stack>
          </div>
        </Paper>

        <Paper className="mb-6 rounded-2xl p-5 shadow-wave md:p-6">
          <Typography variant="h3" className="mb-4 text-xl text-govBlue">
            Buscar Abrigos
          </Typography>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
            <TextField
              label="Cidade"
              size="small"
              value={filtros.cidade}
              onChange={(e) => setFiltros((prev) => ({ ...prev, cidade: e.target.value }))}
            />
            <TextField
              label="Bairro"
              size="small"
              value={filtros.bairro}
              onChange={(e) => setFiltros((prev) => ({ ...prev, bairro: e.target.value }))}
            />
            <TextField
              label="Nome do abrigo"
              size="small"
              value={filtros.nome}
              onChange={(e) => setFiltros((prev) => ({ ...prev, nome: e.target.value }))}
            />
            <FormControl size="small">
              <InputLabel>Status</InputLabel>
              <Select
                label="Status"
                value={filtros.status}
                onChange={(e) => setFiltros((prev) => ({ ...prev, status: e.target.value as Filtros["status"] }))}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="aberto">Aberto</MenuItem>
                <MenuItem value="lotado">Lotado</MenuItem>
                <MenuItem value="fechado">Fechado</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small">
              <InputLabel>Aceita pets</InputLabel>
              <Select
                label="Aceita pets"
                value={filtros.aceita_pets}
                onChange={(e) =>
                  setFiltros((prev) => ({
                    ...prev,
                    aceita_pets: e.target.value as Filtros["aceita_pets"],
                  }))
                }
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="1">Sim</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small">
              <InputLabel>Acessibilidade</InputLabel>
              <Select
                label="Acessibilidade"
                value={filtros.acessibilidade}
                onChange={(e) =>
                  setFiltros((prev) => ({
                    ...prev,
                    acessibilidade: e.target.value as Filtros["acessibilidade"],
                  }))
                }
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="1">Sim</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small">
              <InputLabel>Somente com vagas</InputLabel>
              <Select
                label="Somente com vagas"
                value={filtros.com_vagas ? "1" : ""}
                onChange={(e) => setFiltros((prev) => ({ ...prev, com_vagas: e.target.value === "1" }))}
              >
                <MenuItem value="">Nao</MenuItem>
                <MenuItem value="1">Sim</MenuItem>
              </Select>
            </FormControl>
          </div>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} className="mt-4">
            <Button
              variant="contained"
              startIcon={<SearchRoundedIcon />}
              onClick={() => carregarAbrigos()}
              className="!bg-govBlue hover:!bg-govNavy"
            >
              Aplicar filtros
            </Button>
            <Button
              variant="outlined"
              onClick={() => {
                setFiltros(filtrosIniciais);
                carregarAbrigos(filtrosIniciais);
              }}
              className="!border-govBlue !text-govBlue hover:!border-govNavy hover:!text-govNavy"
            >
              Limpar
            </Button>
            <Button variant="contained" color="warning" startIcon={<AddHomeRoundedIcon />} onClick={() => setOpenDialog(true)}>
              Novo abrigo
            </Button>
          </Stack>
        </Paper>

        {erro && (
          <Alert severity="error" className="mb-5 rounded-xl">
            {erro}
          </Alert>
        )}

        {loading && <LinearProgress className="mb-5 rounded-full" />}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {abrigos.map((abrigo) => {
            const ocupacao =
              abrigo.capacidade_total > 0
                ? Math.round(((abrigo.capacidade_total - abrigo.vagas_disponiveis) / abrigo.capacidade_total) * 100)
                : 0;

            return (
              <Card key={abrigo.id} className="rounded-2xl border border-[rgba(19,81,180,0.2)] shadow-wave">
                <CardContent className="space-y-3">
                  <Stack direction="row" spacing={2} sx={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                    <Box>
                      <Typography variant="h3" className="text-xl text-govBlue">
                        {abrigo.nome}
                      </Typography>
                      <Typography className="text-sm text-slate-600">
                        {abrigo.endereco} - {abrigo.bairro}, {abrigo.cidade}
                      </Typography>
                    </Box>
                    <Chip
                      label={abrigo.status.toUpperCase()}
                      color={abrigo.status === "aberto" ? "success" : abrigo.status === "lotado" ? "warning" : "default"}
                    />
                  </Stack>

                  <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                    <Chip
                      icon={<PetsRoundedIcon />}
                      label={abrigo.aceita_pets ? "Aceita pets" : "Nao aceita pets"}
                      variant={abrigo.aceita_pets ? "filled" : "outlined"}
                      color={abrigo.aceita_pets ? "secondary" : "default"}
                      size="small"
                    />
                    <Chip
                      icon={<AccessibleRoundedIcon />}
                      label={abrigo.acessibilidade ? "Com acessibilidade" : "Sem acessibilidade"}
                      variant={abrigo.acessibilidade ? "filled" : "outlined"}
                      color={abrigo.acessibilidade ? "primary" : "default"}
                      size="small"
                    />
                  </Stack>

                  <Box>
                    <Typography className="text-sm font-semibold text-slate-700">
                      Vagas: {abrigo.vagas_disponiveis} / {abrigo.capacidade_total}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={ocupacao}
                      color={ocupacao >= 90 ? "error" : ocupacao >= 70 ? "warning" : "success"}
                      className="mt-1 rounded-full"
                    />
                  </Box>

                  {abrigo.itens_necessarios && (
                    <Alert severity="info" className="rounded-xl">
                      Itens necessarios: {abrigo.itens_necessarios}
                    </Alert>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {!loading && !erro && abrigos.length === 0 && (
          <Paper className="rounded-2xl p-10 text-center shadow-wave">
            <Typography variant="h3" className="mb-2 text-govBlue">
              Nenhum abrigo encontrado
            </Typography>
            <Typography className="text-slate-600">Tente ajustar os filtros para ampliar sua busca.</Typography>
          </Paper>
        )}
      </Container>

      <Box component="footer" className="mt-10 border-t border-[rgba(19,81,180,0.18)] bg-white/95 py-6 text-center">
        <div className="mx-auto mb-3 h-1 w-24 rounded-full bg-govYellow" />
        <Typography variant="h6" className="text-lg font-bold text-slate-700 md:text-xl">
          @Matheus Rosa
        </Typography>
      </Box>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} fullWidth maxWidth="md">
        <DialogTitle className="text-govBlue">Cadastrar novo abrigo</DialogTitle>
        <DialogContent>
          <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
            <TextField
              label="Nome"
              value={novoAbrigo.nome}
              onChange={(e) => setNovoAbrigo((prev) => ({ ...prev, nome: e.target.value }))}
            />
            <TextField
              label="Telefone"
              value={novoAbrigo.telefone}
              onChange={(e) => setNovoAbrigo((prev) => ({ ...prev, telefone: e.target.value }))}
            />
            <TextField
              label="Endereco"
              value={novoAbrigo.endereco}
              onChange={(e) => setNovoAbrigo((prev) => ({ ...prev, endereco: e.target.value }))}
            />
            <TextField
              label="Bairro"
              value={novoAbrigo.bairro}
              onChange={(e) => setNovoAbrigo((prev) => ({ ...prev, bairro: e.target.value }))}
            />
            <TextField
              label="Cidade"
              value={novoAbrigo.cidade}
              onChange={(e) => setNovoAbrigo((prev) => ({ ...prev, cidade: e.target.value }))}
            />
            <TextField
              label="Capacidade total"
              type="number"
              value={novoAbrigo.capacidade_total}
              onChange={(e) => setNovoAbrigo((prev) => ({ ...prev, capacidade_total: e.target.value }))}
            />
            <TextField
              label="Vagas disponiveis"
              type="number"
              value={novoAbrigo.vagas_disponiveis}
              onChange={(e) => setNovoAbrigo((prev) => ({ ...prev, vagas_disponiveis: e.target.value }))}
            />
            <FormControl>
              <InputLabel>Status</InputLabel>
              <Select
                label="Status"
                value={novoAbrigo.status}
                onChange={(e) =>
                  setNovoAbrigo((prev) => ({
                    ...prev,
                    status: e.target.value as NovoAbrigo["status"],
                  }))
                }
              >
                <MenuItem value="aberto">Aberto</MenuItem>
                <MenuItem value="lotado">Lotado</MenuItem>
                <MenuItem value="fechado">Fechado</MenuItem>
              </Select>
            </FormControl>
            <FormControl>
              <InputLabel>Aceita pets</InputLabel>
              <Select
                label="Aceita pets"
                value={String(novoAbrigo.aceita_pets)}
                onChange={(e) =>
                  setNovoAbrigo((prev) => ({
                    ...prev,
                    aceita_pets: Number(e.target.value),
                  }))
                }
              >
                <MenuItem value="0">Nao</MenuItem>
                <MenuItem value="1">Sim</MenuItem>
              </Select>
            </FormControl>
            <FormControl>
              <InputLabel>Acessibilidade</InputLabel>
              <Select
                label="Acessibilidade"
                value={String(novoAbrigo.acessibilidade)}
                onChange={(e) =>
                  setNovoAbrigo((prev) => ({
                    ...prev,
                    acessibilidade: Number(e.target.value),
                  }))
                }
              >
                <MenuItem value="0">Nao</MenuItem>
                <MenuItem value="1">Sim</MenuItem>
              </Select>
            </FormControl>
            <TextField
              className="md:col-span-2"
              label="Itens necessarios"
              value={novoAbrigo.itens_necessarios}
              onChange={(e) => setNovoAbrigo((prev) => ({ ...prev, itens_necessarios: e.target.value }))}
            />
          </div>
        </DialogContent>
        <DialogActions className="px-6 pb-5">
          <Button onClick={() => setOpenDialog(false)}>Cancelar</Button>
          <Button variant="contained" onClick={cadastrarAbrigo}>
            Cadastrar
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snack.open}
        autoHideDuration={3500}
        onClose={() => setSnack((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnack((prev) => ({ ...prev, open: false }))}
          severity={snack.type}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default App;
