import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function formatarMoeda(valor) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
}

function formatarData(data) {
  return new Date(data).toLocaleDateString('pt-BR');
}

export default function DashboardScreen({ navigation }) {
  const [transacoes, setTransacoes] = useState([]);
  const [saldo, setSaldo] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const { logout } = useAuth();

  const mesAtual = new Date().getMonth();
  const anoAtual = new Date().getFullYear();

  useFocusEffect(
    useCallback(() => {
      carregarTransacoes();
    }, [])
  );

  async function carregarTransacoes() {
    setCarregando(true);
    try {
      const resposta = await api.get('/transactions');
      const todas = resposta.data;

      const doMes = todas
        .filter((t) => {
          const d = new Date(t.date);
          return d.getMonth() === mesAtual && d.getFullYear() === anoAtual;
        })
        .sort((a, b) => new Date(b.date) - new Date(a.date));

      const totalSaldo = todas.reduce((acc, t) => {
        return acc + (t.type === 'income' ? t.amount : -t.amount);
      }, 0);

      setTransacoes(doMes);
      setSaldo(totalSaldo);
    } catch (erro) {
      Alert.alert('Erro', 'Não foi possível carregar as transações.');
    } finally {
      setCarregando(false);
    }
  }

  function handleLogout() {
    Alert.alert('Sair', 'Deseja realmente sair?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: logout },
    ]);
  }

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={handleLogout} style={{ marginRight: 16 }}>
          <Text style={{ color: '#1a237e', fontSize: 14, fontWeight: 'bold' }}>Sair</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  function renderItem({ item }) {
    const positivo = item.type === 'income';
    return (
      <TouchableOpacity
        style={estilos.item}
        onPress={() => navigation.navigate('EditTransaction', { transacao: item })}
      >
        <View style={estilos.itemEsquerda}>
          <Text style={estilos.itemDescricao}>{item.description}</Text>
          <Text style={estilos.itemCategoria}>{item.category}</Text>
          <Text style={estilos.itemData}>{formatarData(item.date)}</Text>
        </View>
        <Text style={[estilos.itemValor, { color: positivo ? '#2e7d32' : '#c62828' }]}>
          {positivo ? '+' : '-'} {formatarMoeda(Math.abs(item.amount))}
        </Text>
      </TouchableOpacity>
    );
  }

  const nomeMes = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  return (
    <View style={estilos.container}>
      <View style={[estilos.cardSaldo, { backgroundColor: saldo >= 0 ? '#1a237e' : '#b71c1c' }]}>
        <Text style={estilos.cardLabel}>Saldo Total</Text>
        <Text style={estilos.cardValor}>{formatarMoeda(saldo)}</Text>
      </View>

      <Text style={estilos.secaoTitulo}>Transações — {nomeMes}</Text>

      {carregando ? (
        <ActivityIndicator color="#1a237e" style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={transacoes}
          keyExtractor={(item) => item._id || item.id}
          renderItem={renderItem}
          contentContainerStyle={transacoes.length === 0 && estilos.listaVazia}
          ListEmptyComponent={
            <Text style={estilos.semTransacoes}>Nenhuma transação este mês.</Text>
          }
        />
      )}

      <TouchableOpacity
        style={estilos.botaoFlutuante}
        onPress={() => navigation.navigate('AddTransaction')}
      >
        <Text style={estilos.botaoFlutuanteTexto}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6ff',
  },
  cardSaldo: {
    margin: 16,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
  },
  cardLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    marginBottom: 8,
  },
  cardValor: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  secaoTitulo: {
    color: '#1a237e',
    fontSize: 14,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginBottom: 8,
    textTransform: 'capitalize',
  },
  item: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 8,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 1,
  },
  itemEsquerda: {
    flex: 1,
  },
  itemDescricao: {
    fontSize: 15,
    color: '#1a237e',
    fontWeight: '600',
  },
  itemCategoria: {
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  itemData: {
    fontSize: 12,
    color: '#aaa',
    marginTop: 2,
  },
  itemValor: {
    fontSize: 15,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  listaVazia: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  semTransacoes: {
    textAlign: 'center',
    color: '#aaa',
    marginTop: 48,
    fontSize: 15,
  },
  botaoFlutuante: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1a237e',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  botaoFlutuanteTexto: {
    color: '#fff',
    fontSize: 28,
    lineHeight: 32,
  },
});
