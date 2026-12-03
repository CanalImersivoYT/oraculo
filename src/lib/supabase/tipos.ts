
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "agenda": {
                  Row: {
                    "criado_em": string,"data": string,"feito": boolean,"id": string,"negocio_id": string,"texto": string,"tipo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_em"?: string,"data": string,"feito"?: boolean,"id"?: string,"negocio_id": string,"texto": string,"tipo": string
                  }
                  Update: {
                    "criado_em"?: string,"data"?: string,"feito"?: boolean,"id"?: string,"negocio_id"?: string,"texto"?: string,"tipo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "agenda_negocio_id_fkey"
      columns: ["negocio_id"]
isOneToOne: false
      referencedRelation: "negocios"
      referencedColumns: ["id"]
    }
                  ]
                },"assinaturas": {
                  Row: {
                    "atualizado_em": string,"negocio_id": string,"pago_ate": string | null,"plano": string,"referencia_externa": string | null,"status": string,"teste_ate": string
                  }
                  ComputedFields: never
                  Insert: {
                    "atualizado_em"?: string,"negocio_id": string,"pago_ate"?: string | null,"plano"?: string,"referencia_externa"?: string | null,"status"?: string,"teste_ate"?: string
                  }
                  Update: {
                    "atualizado_em"?: string,"negocio_id"?: string,"pago_ate"?: string | null,"plano"?: string,"referencia_externa"?: string | null,"status"?: string,"teste_ate"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "assinaturas_negocio_id_fkey"
      columns: ["negocio_id"]
isOneToOne: true
      referencedRelation: "negocios"
      referencedColumns: ["id"]
    }
                  ]
                },"avaliacoes": {
                  Row: {
                    "comentario": string,"criado_em": string,"id": string,"negocio_id": string,"nota": number
                  }
                  ComputedFields: never
                  Insert: {
                    "comentario"?: string,"criado_em"?: string,"id"?: string,"negocio_id": string,"nota": number
                  }
                  Update: {
                    "comentario"?: string,"criado_em"?: string,"id"?: string,"negocio_id"?: string,"nota"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "avaliacoes_negocio_id_fkey"
      columns: ["negocio_id"]
isOneToOne: false
      referencedRelation: "negocios"
      referencedColumns: ["id"]
    }
                  ]
                },"canais": {
                  Row: {
                    "ativo": boolean,"criado_em": string,"id": string,"negocio_id": string,"nome": string,"taxa_fixa_centavos": number,"taxa_percentual": number
                  }
                  ComputedFields: never
                  Insert: {
                    "ativo"?: boolean,"criado_em"?: string,"id"?: string,"negocio_id": string,"nome": string,"taxa_fixa_centavos"?: number,"taxa_percentual"?: number
                  }
                  Update: {
                    "ativo"?: boolean,"criado_em"?: string,"id"?: string,"negocio_id"?: string,"nome"?: string,"taxa_fixa_centavos"?: number,"taxa_percentual"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "canais_negocio_id_fkey"
      columns: ["negocio_id"]
isOneToOne: false
      referencedRelation: "negocios"
      referencedColumns: ["id"]
    }
                  ]
                },"compra_itens": {
                  Row: {
                    "compra_id": string,"id": string,"ingrediente_id": string,"negocio_id": string,"preco_centavos": number,"quantidade": number
                  }
                  ComputedFields: never
                  Insert: {
                    "compra_id": string,"id"?: string,"ingrediente_id": string,"negocio_id": string,"preco_centavos": number,"quantidade": number
                  }
                  Update: {
                    "compra_id"?: string,"id"?: string,"ingrediente_id"?: string,"negocio_id"?: string,"preco_centavos"?: number,"quantidade"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "compra_itens_compra_id_negocio_id_fkey"
      columns: ["compra_id","negocio_id"]
isOneToOne: false
      referencedRelation: "compras"
      referencedColumns: ["id","negocio_id"]
    },{
      foreignKeyName: "compra_itens_ingrediente_id_negocio_id_fkey"
      columns: ["ingrediente_id","negocio_id"]
isOneToOne: false
      referencedRelation: "ingredientes"
      referencedColumns: ["id","negocio_id"]
    },{
      foreignKeyName: "compra_itens_negocio_id_fkey"
      columns: ["negocio_id"]
isOneToOne: false
      referencedRelation: "negocios"
      referencedColumns: ["id"]
    }
                  ]
                },"compras": {
                  Row: {
                    "criado_em": string,"data": string,"fornecedor": string | null,"id": string,"negocio_id": string,"total_centavos": number
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_em"?: string,"data": string,"fornecedor"?: string | null,"id"?: string,"negocio_id": string,"total_centavos": number
                  }
                  Update: {
                    "criado_em"?: string,"data"?: string,"fornecedor"?: string | null,"id"?: string,"negocio_id"?: string,"total_centavos"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "compras_negocio_id_fkey"
      columns: ["negocio_id"]
isOneToOne: false
      referencedRelation: "negocios"
      referencedColumns: ["id"]
    }
                  ]
                },"despesas": {
                  Row: {
                    "categoria": string,"criado_em": string,"data": string,"descricao": string,"fim": string | null,"id": string,"negocio_id": string,"tipo": string,"valor_centavos": number
                  }
                  ComputedFields: never
                  Insert: {
                    "categoria"?: string,"criado_em"?: string,"data": string,"descricao": string,"fim"?: string | null,"id"?: string,"negocio_id": string,"tipo": string,"valor_centavos": number
                  }
                  Update: {
                    "categoria"?: string,"criado_em"?: string,"data"?: string,"descricao"?: string,"fim"?: string | null,"id"?: string,"negocio_id"?: string,"tipo"?: string,"valor_centavos"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "despesas_negocio_id_fkey"
      columns: ["negocio_id"]
isOneToOne: false
      referencedRelation: "negocios"
      referencedColumns: ["id"]
    }
                  ]
                },"ficha_itens": {
                  Row: {
                    "id": string,"ingrediente_id": string,"negocio_id": string,"produto_id": string,"quantidade": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"ingrediente_id": string,"negocio_id": string,"produto_id": string,"quantidade": number
                  }
                  Update: {
                    "id"?: string,"ingrediente_id"?: string,"negocio_id"?: string,"produto_id"?: string,"quantidade"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "ficha_itens_ingrediente_id_negocio_id_fkey"
      columns: ["ingrediente_id","negocio_id"]
isOneToOne: false
      referencedRelation: "ingredientes"
      referencedColumns: ["id","negocio_id"]
    },{
      foreignKeyName: "ficha_itens_negocio_id_fkey"
      columns: ["negocio_id"]
isOneToOne: false
      referencedRelation: "negocios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ficha_itens_produto_id_negocio_id_fkey"
      columns: ["produto_id","negocio_id"]
isOneToOne: false
      referencedRelation: "produtos"
      referencedColumns: ["id","negocio_id"]
    }
                  ]
                },"ingredientes": {
                  Row: {
                    "atualizado_em": string,"criado_em": string,"eh_preparo": boolean,"id": string,"negocio_id": string,"nome": string,"preco_compra_centavos": number,"quantidade_compra": number,"unidade_base": string
                  }
                  ComputedFields: never
                  Insert: {
                    "atualizado_em"?: string,"criado_em"?: string,"eh_preparo"?: boolean,"id"?: string,"negocio_id": string,"nome": string,"preco_compra_centavos": number,"quantidade_compra": number,"unidade_base": string
                  }
                  Update: {
                    "atualizado_em"?: string,"criado_em"?: string,"eh_preparo"?: boolean,"id"?: string,"negocio_id"?: string,"nome"?: string,"preco_compra_centavos"?: number,"quantidade_compra"?: number,"unidade_base"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ingredientes_negocio_id_fkey"
      columns: ["negocio_id"]
isOneToOne: false
      referencedRelation: "negocios"
      referencedColumns: ["id"]
    }
                  ]
                },"negocios": {
                  Row: {
                    "criado_em": string,"dono_id": string,"fuso": string,"id": string,"nome": string
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_em"?: string,"dono_id": string,"fuso"?: string,"id"?: string,"nome": string
                  }
                  Update: {
                    "criado_em"?: string,"dono_id"?: string,"fuso"?: string,"id"?: string,"nome"?: string
                  }
                  Relationships: [
                    
                  ]
                },"pedido_itens": {
                  Row: {
                    "custo_unitario_centavos": number,"id": string,"negocio_id": string,"nome_produto": string,"pedido_id": string,"preco_unitario_centavos": number,"produto_id": string | null,"quantidade": number
                  }
                  ComputedFields: never
                  Insert: {
                    "custo_unitario_centavos": number,"id"?: string,"negocio_id": string,"nome_produto": string,"pedido_id": string,"preco_unitario_centavos": number,"produto_id"?: string | null,"quantidade": number
                  }
                  Update: {
                    "custo_unitario_centavos"?: number,"id"?: string,"negocio_id"?: string,"nome_produto"?: string,"pedido_id"?: string,"preco_unitario_centavos"?: number,"produto_id"?: string | null,"quantidade"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "pedido_itens_negocio_id_fkey"
      columns: ["negocio_id"]
isOneToOne: false
      referencedRelation: "negocios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pedido_itens_pedido_id_negocio_id_fkey"
      columns: ["pedido_id","negocio_id"]
isOneToOne: false
      referencedRelation: "pedidos"
      referencedColumns: ["id","negocio_id"]
    },{
      foreignKeyName: "pedido_itens_produto_id_fkey"
      columns: ["produto_id"]
isOneToOne: false
      referencedRelation: "produtos"
      referencedColumns: ["id"]
    }
                  ]
                },"pedidos": {
                  Row: {
                    "canal_id": string,"criado_em": string,"custo_centavos": number,"data_hora": string,"desconto_centavos": number,"entrega_centavos": number,"id": string,"negocio_id": string,"observacao": string | null,"subtotal_centavos": number,"taxa_canal_centavos": number,"total_centavos": number
                  }
                  ComputedFields: never
                  Insert: {
                    "canal_id": string,"criado_em"?: string,"custo_centavos": number,"data_hora"?: string,"desconto_centavos"?: number,"entrega_centavos"?: number,"id"?: string,"negocio_id": string,"observacao"?: string | null,"subtotal_centavos": number,"taxa_canal_centavos": number,"total_centavos": number
                  }
                  Update: {
                    "canal_id"?: string,"criado_em"?: string,"custo_centavos"?: number,"data_hora"?: string,"desconto_centavos"?: number,"entrega_centavos"?: number,"id"?: string,"negocio_id"?: string,"observacao"?: string | null,"subtotal_centavos"?: number,"taxa_canal_centavos"?: number,"total_centavos"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "pedidos_canal_id_negocio_id_fkey"
      columns: ["canal_id","negocio_id"]
isOneToOne: false
      referencedRelation: "canais"
      referencedColumns: ["id","negocio_id"]
    },{
      foreignKeyName: "pedidos_negocio_id_fkey"
      columns: ["negocio_id"]
isOneToOne: false
      referencedRelation: "negocios"
      referencedColumns: ["id"]
    }
                  ]
                },"preparo_itens": {
                  Row: {
                    "id": string,"ingrediente_id": string,"negocio_id": string,"preparo_id": string,"quantidade": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"ingrediente_id": string,"negocio_id": string,"preparo_id": string,"quantidade": number
                  }
                  Update: {
                    "id"?: string,"ingrediente_id"?: string,"negocio_id"?: string,"preparo_id"?: string,"quantidade"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "preparo_itens_ingrediente_id_negocio_id_fkey"
      columns: ["ingrediente_id","negocio_id"]
isOneToOne: false
      referencedRelation: "ingredientes"
      referencedColumns: ["id","negocio_id"]
    },{
      foreignKeyName: "preparo_itens_negocio_id_fkey"
      columns: ["negocio_id"]
isOneToOne: false
      referencedRelation: "negocios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "preparo_itens_preparo_id_negocio_id_fkey"
      columns: ["preparo_id","negocio_id"]
isOneToOne: false
      referencedRelation: "ingredientes"
      referencedColumns: ["id","negocio_id"]
    }
                  ]
                },"produtos": {
                  Row: {
                    "ativo": boolean,"atualizado_em": string,"categoria": string | null,"criado_em": string,"custo_manual_centavos": number | null,"id": string,"negocio_id": string,"nome": string,"preco_venda_centavos": number
                  }
                  ComputedFields: never
                  Insert: {
                    "ativo"?: boolean,"atualizado_em"?: string,"categoria"?: string | null,"criado_em"?: string,"custo_manual_centavos"?: number | null,"id"?: string,"negocio_id": string,"nome": string,"preco_venda_centavos"?: number
                  }
                  Update: {
                    "ativo"?: boolean,"atualizado_em"?: string,"categoria"?: string | null,"criado_em"?: string,"custo_manual_centavos"?: number | null,"id"?: string,"negocio_id"?: string,"nome"?: string,"preco_venda_centavos"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "produtos_negocio_id_fkey"
      columns: ["negocio_id"]
isOneToOne: false
      referencedRelation: "negocios"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "apagar_dados":
{ Args: { "p_negocio_id": string }; Returns: undefined
                           },
"atualizar_preco_pela_compra":
{ Args: { "p_ingrediente_id": string }; Returns: undefined
                           },
"carregar_exemplo":
{ Args: { "p_negocio_id": string }; Returns: undefined
                           },
"custo_produto":
{ Args: { "p_produto_id": string }; Returns: number
                           },
"eh_dono":
{ Args: { "n": string }; Returns: boolean
                           },
"excluir_compra":
{ Args: { "p_compra_id": string,"p_negocio_id": string }; Returns: undefined
                           },
"itens_do_pedido":
{ Args: { "p_itens": Json,"p_negocio_id": string }; Returns: {
              "custo": number,"nome": string,"preco": number,"produto_id": string,"quantidade": number
            }[]
                           },
"painel":
{ Args: { "p_fim": string,"p_inicio": string,"p_negocio_id": string }; Returns: Json
                           },
"recalcular_preparo":
{ Args: { "p_preparo_id": string }; Returns: undefined
                           },
"registrar_compra":
{ Args: { "p_data": string,"p_fornecedor": string,"p_itens": Json,"p_negocio_id": string }; Returns: string
                           },
"registrar_pedido":
{ Args: { "p_canal_id": string,"p_data_local": string,"p_desconto_centavos": number,"p_entrega_centavos"?: number,"p_itens": Json,"p_negocio_id": string,"p_observacao": string }; Returns: string
                           },
"salvar_preparo":
{ Args: { "p_id": string,"p_itens": Json,"p_negocio_id": string,"p_nome": string,"p_rendimento": number,"p_unidade_base": string }; Returns: string
                           },
"salvar_produto":
{ Args: { "p_categoria": string,"p_custo_manual_centavos"?: number,"p_id": string,"p_itens": Json,"p_negocio_id": string,"p_nome": string,"p_preco_centavos": number }; Returns: string
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
