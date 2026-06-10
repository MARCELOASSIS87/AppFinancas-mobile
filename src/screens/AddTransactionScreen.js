import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import api from '../services/api';

const METODOS = ['Dinheiro', 'Cartão de Débito', 'Cartão de Crédito', 'Pix', 'Transferência'];
const STATUS = ['Pago', 'Recebido', 'Pendente'];

// getLabel/getValue permitem usar com string[] ou {id,name}[]
function CampoPicker({ label, opcoes, valor, onSelecionar, getLabel = (op) => op, getValue = (op) => op }) {
  return (
    <View style={estilos.grupoLabel}>
      <Text style={estilos.label}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
        {opcoes.map((op) => (
          <TouchableOpacity
            key={String(getValue(op))}
            style={[estilos.chip, valor === getValue(op) && estilos.chipSelecionado]}
            onPress={() => onSelecionar(getValue(op))}
          >
            <Text style={[estilos.chipTexto, valor === getValue(op) && estilos.chipTextoSelecionado]}>
              {getLabel(op)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

export default function AddTransactionScreen({ navigation }) {
  const hoje = new Date().toISOString().split('T')[0];
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [data, setData] = useState(hoje);
  const [categoriaId, setCategoriaId] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [metodo, setMetodo] = useState('');
  const [status, setStatus] = useState('');
  const [tipo, setTipo] = useState('expense');
  const [observacoes, setObservacoes] = useState('');
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    async function carregarCategorias() {
      try {
        const resposta = await api.get('/categories');
        setCategorias(resposta.data);
      } catch {
        Alert.alert('Erro', 'Não foi possível carregar as categorias.');
      }
    }
    carregarCategorias();
  }, []);

  async function handleSalvar() {
    if (!descricao || !valor || !data || !categoriaId || !status) {
      Alert.alert('Atenção', 'Preencha os campos obrigatórios: descrição, valor, data, categoria e status.');
      return;
    }
    const valorNum = parseFloat(valor.replace(',', '.'));
    if (isNaN(valorNum) || valorNum <= 0) {
      Alert.alert('Atenção', 'Informe um valor válido.');
      return;
    }
    setCarregando(true);
    try {
      await api.post('/transactions', {
        description: descricao,
        amount: valorNum,
        date: data,
        categoryId,
        paymentMethod: metodo,
        status,
        type: tipo,
        notes: observacoes,
      });
      navigation.goBack();
    } catch (erro) {
      Alert.alert('Erro', erro.response?.data?.message || 'Não foi possível salvar a transação.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <ScrollView style={estilos.container} keyboardShouldPersistTaps="handled">
      <View style={estilos.tipoContainer}>
        <TouchableOpacity
          style={[estilos.tipoBotao, tipo === 'expense' && estilos.tipoDespesa]}
          onPress={() => setTipo('expense')}
        >
          <Text style={[estilos.tipoTexto, tipo === 'expense' && { color: '#fff' }]}>Despesa</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[estilos.tipoBotao, tipo === 'income' && estilos.tipoReceita]}
          onPress={() => setTipo('income')}
        >
          <Text style={[estilos.tipoTexto, tipo === 'income' && { color: '#fff' }]}>Receita</Text>
        </TouchableOpacity>
      </View>

      <Text style={estilos.label}>Descrição *</Text>
      <TextInput style={estilos.campo} value={descricao} onChangeText={setDescricao} placeholder="Ex: Supermercado" placeholderTextColor="#aaa" />

      <Text style={estilos.label}>Valor (R$) *</Text>
      <TextInput style={estilos.campo} value={valor} onChangeText={setValor} placeholder="0,00" placeholderTextColor="#aaa" keyboardType="decimal-pad" />

      <Text style={estilos.label}>Data *</Text>
      <TextInput style={estilos.campo} value={data} onChangeText={setData} placeholder="AAAA-MM-DD" placeholderTextColor="#aaa" />

      <CampoPicker
        label="Categoria *"
        opcoes={categorias}
        valor={categoriaId}
        onSelecionar={setCategoriaId}
        getLabel={(op) => op.name}
        getValue={(op) => op.id}
      />
      <CampoPicker label="Método de Pagamento" opcoes={METODOS} valor={metodo} onSelecionar={setMetodo} />
      <CampoPicker label="Status *" opcoes={STATUS} valor={status} onSelecionar={setStatus} />

      <Text style={estilos.label}>Observações</Text>
      <TextInput
        style={[estilos.campo, { height: 80 }]}
        value={observacoes}
        onChangeText={setObservacoes}
        placeholder="Opcional"
        placeholderTextColor="#aaa"
        multiline
      />

      <TouchableOpacity style={estilos.botaoSalvar} onPress={handleSalvar} disabled={carregando}>
        {carregando ? <ActivityIndicator color="#fff" /> : <Text style={estilos.botaoTexto}>Salvar</Text>}
      </TouchableOpacity>

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6ff',
    padding: 16,
  },
  tipoContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#c5cae9',
  },
  tipoBotao: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  tipoDespesa: {
    backgroundColor: '#c62828',
  },
  tipoReceita: {
    backgroundColor: '#2e7d32',
  },
  tipoTexto: {
    fontWeight: 'bold',
    color: '#555',
  },
  grupoLabel: {
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    color: '#1a237e',
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 4,
  },
  campo: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#c5cae9',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#1a237e',
    marginBottom: 12,
  },
  chip: {
    borderWidth: 1,
    borderColor: '#c5cae9',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginRight: 8,
    backgroundColor: '#fff',
  },
  chipSelecionado: {
    backgroundColor: '#1a237e',
    borderColor: '#1a237e',
  },
  chipTexto: {
    color: '#555',
    fontSize: 13,
  },
  chipTextoSelecionado: {
    color: '#fff',
  },
  botaoSalvar: {
    backgroundColor: '#1a237e',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  botaoTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
