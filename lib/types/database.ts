// Supabase Database Types

export type Profile = {
  id: string;
  email: string;
  stripe_customer_id: string | null;
  created_at: string;
  updated_at: string;
};

export type Subscription = {
  id: string;
  user_id: string;
  studio_id: string;
  stripe_subscription_id: string;
  status: string;
  created_at: string;
  updated_at: string;
};

export type QRCode = {
  id: string;
  user_id: string;
  name: string;
  content: string;
  size: number;
  foreground_color: string;
  background_color: string;
  logo_url: string | null;
  error_correction: "L" | "M" | "Q" | "H";
  scan_count: number;
  last_scanned_at: string | null;
  tags: string[];
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type QRScan = {
  id: string;
  qr_code_id: string;
  scanned_at: string;
  ip_address: string | null;
  user_agent: string | null;
  country: string | null;
  city: string | null;
  device_type: string | null;
  browser: string | null;
  referrer: string | null;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Profile, "id" | "created_at" | "updated_at">>;
      };
      subscriptions: {
        Row: Subscription;
        Insert: Omit<Subscription, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Subscription, "id" | "created_at" | "updated_at">>;
      };
      qr_codes: {
        Row: QRCode;
        Insert: Omit<
          QRCode,
          "id" | "scan_count" | "last_scanned_at" | "created_at" | "updated_at"
        > & {
          scan_count?: number;
          last_scanned_at?: string | null;
        };
        Update: Partial<
          Omit<QRCode, "id" | "user_id" | "created_at" | "updated_at">
        >;
      };
      qr_scans: {
        Row: QRScan;
        Insert: Omit<QRScan, "id" | "scanned_at">;
        Update: Partial<Omit<QRScan, "id" | "qr_code_id" | "scanned_at">>;
      };
    };
  };
};
