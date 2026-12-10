import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FooterComponent } from '../../components/footer/footer';
import { NavComponent } from '../../components/nav/nav';
import { HeaderComponent } from '../../components/header/header';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSidenavModule } from '@angular/material/sidenav';
import { DetailsService } from '../../service/details.service';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { UnidadesService } from '../../service/unidades.service';
import { MatDialog } from '@angular/material/dialog';
import { DialogComponent } from '../../components/dialog/dialog';
import { LoadingService } from '../../service/loading.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { DialogNewSenhaComponent } from '../../components/dialog-new-senha/dialog-new-senha';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [
    HeaderComponent,
    NavComponent,
    FooterComponent,
    MatCardModule,
    MatIconModule,
    MatSidenavModule,
    MatButtonModule,
    DatePipe,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
})
export class PerfilComponent implements OnInit {
  usuario: any = null;
  unidades: any[] = [];
  userForm!: FormGroup;
  formCriado = false;
  payload: any = null;

  constructor(
    private detailsService: DetailsService,
    private cdr: ChangeDetectorRef,
    private fb: FormBuilder,
    private unidadesService: UnidadesService,
    private loadingService: LoadingService,
    private toast: ToastrService,
    private dialog: MatDialog,
  ) {}

  ngOnInit() {
    //Cria o formulário
    this.createForm();

    //Carrega as unidades
    this.carregarUnidades();
  }

  createForm(): void {
    this.userForm = this.fb.group({
      id: this.fb.control(''),
      nome: this.fb.control(''),
      email: this.fb.control(''),
      role: this.fb.control(''),
      om: this.fb.control(''),
    });
  }

  /***************************Carrega as unidades***********************************/
  carregarUnidades(): void {
    this.unidadesService.getUnidades().subscribe({
      next: (unidades) => {
        this.unidades = unidades;
        // Busca o usuário somente depois de carregar as unidades
        this.carregadadosEdicaoUsuario();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erro ao carregar unidades:', error);
      },
    });
  }

  /***************************Carrega dados para edição do usuário***********************************/
  carregadadosEdicaoUsuario(): void {
    this.detailsService.detailsUser().subscribe({
      next: (data) => {
        this.usuario = data;

        // Encontra a OM usando o nome correto da propriedade
        const unidadeSelecionada = this.unidades.find(
          (unidade) => Number(unidade.cd_unidade) === Number(this.usuario.cod_unidade),
        );

        if (!unidadeSelecionada) {
          console.error('Unidade do usuário não encontrada nas unidades carregadas.');
        }

        this.userForm.patchValue({
          id: this.usuario.id,
          nome: this.usuario.nome,
          email: this.usuario.email,
          role: this.usuario.role,
          om: unidadeSelecionada?.cd_unidade ?? '',
        });

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erro ao buscar detalhes do usuário:', error);
      },
    });
  }

  /***************************Salva alterações do usuário***********************************/
  salvarAlteracoes(): void {
    const dialogRef = this.dialog.open(DialogComponent, {
      width: '450px',
      maxWidth: '95vw',
      data: {
        title: 'Editar usuário',
        messageBefore: 'Deseja realmente editar o usuário ',
        highlightText: 'Renan Oliveira',
        messageAfter: '?',
        confirmText: 'Editar',
        cancelText: 'Cancelar',
      },
    });

    dialogRef.afterClosed().subscribe((resultado) => {
      if (resultado === true) {
        this.payload = {
          id: this.userForm.value.id,
          nome: this.userForm.value.nome,
          email: this.userForm.value.email,
          role: this.userForm.value.role,
          cod_unidade: Number(this.userForm.value.om),
        };

        // Obtém o timestamp de início do carregamento e exibe o spinner
        const inicioLoading = this.loadingService.show();

        // Service para editar o usuário.
        this.detailsService.updateUser(this.payload).subscribe({
          next: (data) => {
            console.log('Usuário editado com sucesso:', data);
            // Oculta o spinner de carregamento
            this.loadingService.hide(inicioLoading);

            this.toast.success('Login realizado com sucesso', 'Login', {
              timeOut: 7000,
            });

            // Dispara o aviso para o Header!
            this.detailsService.notifyUserUpdated();

            // Atualiza os dados do usuário na tela
            this.carregadadosEdicaoUsuario();
          },
          error: (error) => {
            console.error('Erro ao editar usuário:', error);
            this.toast.error('Não foi possível editar os dados do usuário.');
          },
        });
      }
    });
  }

  alterarSenha() {
    this.dialog.open(DialogNewSenhaComponent, {
      width: '450px',
      maxWidth: '95vw',
      data: { id: this.userForm.value.id },
    });
  }
}
