ALTER TABLE subscriptions ADD document TEXT;
CREATE UNIQUE INDEX "subscriptions_project_document_key" ON subscriptions(project,document);
