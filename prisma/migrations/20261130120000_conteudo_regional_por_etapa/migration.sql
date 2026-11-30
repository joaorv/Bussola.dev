-- CreateTable
CREATE TABLE "_ConteudoRegionalToEtapa" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ConteudoRegionalToEtapa_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_ConteudoRegionalToEtapa_B_index" ON "_ConteudoRegionalToEtapa"("B");

-- AddForeignKey
ALTER TABLE "_ConteudoRegionalToEtapa" ADD CONSTRAINT "_ConteudoRegionalToEtapa_A_fkey" FOREIGN KEY ("A") REFERENCES "ConteudoRegional"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ConteudoRegionalToEtapa" ADD CONSTRAINT "_ConteudoRegionalToEtapa_B_fkey" FOREIGN KEY ("B") REFERENCES "Etapa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

