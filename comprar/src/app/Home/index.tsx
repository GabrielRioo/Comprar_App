import { useState, useEffect } from 'react'
import { Image, View, TouchableOpacity, Text, FlatList, Alert } from 'react-native';
import { styles } from './styles';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Filter } from '@/components/Filter'
import { FilterStatus } from '@/types/FilterStatus';
import { Item } from '@/components/Item';
import { itemsStorage, ItemStorage } from '@/storage/itemsStorage'

const FILTER_STATUS: FilterStatus[] = [FilterStatus.PENDING, FilterStatus.DONE];
// const ITEMS = [
//   { id: '1', status: FilterStatus.DONE, description: '1 pacote de café'},
//   { id: '2', status: FilterStatus.PENDING, description: '3 pacote de macarrão'},
//   { id: '3', status: FilterStatus.PENDING, description: '3 cebolas'}
// ]

export function Home() {
  const [filter, setFilter] = useState(FilterStatus.PENDING);
  const [description, setDescription] = useState("");
  const [items, setItems] = useState<ItemStorage[]>()
  // let filter = FilterStatus.PENDING;

  async function handleAdd() {
    if (!description.trim()) {
      return Alert.alert("Adicionar", "Informe a descrição para adicionar")
    }

    const newItem = {
      id: Math.random().toString(36).substring(2),
      description,
      status: FilterStatus.PENDING
    }

    await itemsStorage.add(newItem)
    await itemsByStatus()

    Alert.alert("Adicionado", `Adicionado ${description}`)
    setFilter(FilterStatus.PENDING)
    setDescription("")
  }

  async function itemsByStatus() {
    try {
      const response = await itemsStorage.getByStatus(filter);
      setItems(response);

    } catch (error) {
      console.log(error)
      Alert.alert("Erro", "Não foi possivel filtrar.")
    }
  }

  async function handleRemove(id: string) {
    try {
      await itemsStorage.remove(id);
      await itemsByStatus()
    } catch (error) {
      console.log(error)
      Alert.alert("Remover", "Não foi possivel remover.")
    }
  }

  function handleClear() {
    Alert.alert("Limpar", "Deseja remover todos?", [
      {text: "Não", style: "cancel"},
      {text: "Sim", onPress: () => onClear()}
    ])
  }

  async function onClear() {
    try {
      await itemsStorage.clear();
      setItems([])
    } catch (error) {
      console.log(error)
      Alert.alert("Erro", "Não foi possivel limpar todos os itens.")
    }
  }

  async function handleToggleItemStatus(id: string) {
    try {
      await itemsStorage.toggleStatus(id)
      await itemsByStatus()
    } catch (error) {
      console.log(error)
      Alert.alert("Erro", "Não foi possivel atualizar o status.")
    }
  }

  useEffect(() => {
    itemsByStatus();
  }, [filter])

  return (
    <View style={styles.container}>
      <Image style={styles.logo} source={require("@/assets/logo.png")} />

      <View style={styles.form}>
        <Input 
          placeholder='O que você precisa comprar?' 
          onChangeText={setDescription}
          value={description}
        />
        <Button title="Adicionar" onPress={handleAdd}/>
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          {
            FILTER_STATUS.map((status) => (
              <Filter 
                key={status} 
                status={status} 
                isActive={status === filter}
                onPress={() => setFilter(status)} />
            ))
          }

          <TouchableOpacity 
            style={styles.clearButton} 
            activeOpacity={0.5}
            onPress={handleClear}>
            <Text style={styles.clearText}> Limpar </Text>
          </TouchableOpacity>
        </View>


        <FlatList
          data={items}
          keyExtractor={item => item.id}
          renderItem={({item}) => (
             <Item
              data={item}
              onStatus={() => handleToggleItemStatus(item.id)}
              onRemove={() => handleRemove(item.id)}
            />
          )}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={() => <Text style={styles.empty}> Nenhum item aqui. </Text>}
        />
        {/* {
          ITEMS.map((value) => (
            <Item
              key={value}
              data={{ status: FilterStatus.DONE, description: String(value) }}
              onStatus={() => console.log("muda status")}
              onRemove={() => console.log('removido')}
            />
          ))
        } */}
      </View>
    </View>
  );
}


